import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"
import { createOpenAICompatible } from "@ai-sdk/openai-compatible"
import {
  createUIMessageStream,
  createUIMessageStreamResponse,
  generateText,
  Output,
  streamText,
  tool,
  toUIMessageStream,
  type LanguageModel,
  type UIMessageStreamWriter,
} from "ai"
import {
  createSlateEditor,
  nanoid,
  type SlateEditor,
  type Value,
} from "platejs"
import { z } from "zod"

import {
  DEFAULT_AI_ENDPOINT,
  normalizeAIEndpoint,
} from "@/registry/components/editor/ai-provider"
import { BaseEditorKit } from "@/registry/components/editor/editor-base-kit"
import type {
  ChatMessage,
  ToolName,
} from "@/registry/components/editor/use-chat"
import { markdownJoinerTransform } from "@/registry/lib/markdown-joiner-transform"
import { getAdminSession } from "@/features/admin/lib/session"
import { getResolvedAIProviderConfig } from "@/features/site-config/ai-provider"

import {
  buildEditTableMultiCellPrompt,
  getChooseToolPrompt,
  getCommentPrompt,
  getEditPrompt,
  getGeneratePrompt,
} from "./prompt"

const requestSchema = z.object({
  ctx: z.object({
    children: z.array(z.unknown()),
    selection: z.unknown(),
    toolName: z.enum(["comment", "edit", "generate"]).optional(),
  }),
  messages: z.array(z.unknown()),
  endpoint: z.string().trim().optional(),
  apiKey: z.string().trim().optional(),
  model: z.string().trim().min(1).optional(),
})

export async function POST(req: NextRequest) {
  const session = await getAdminSession()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 })
  }

  const parsed = requestSchema.safeParse(await req.json())
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 })
  }

  const { ctx, apiKey, endpoint, model: modelId } = parsed.data
  const { children, selection, toolName: toolNameParam } = ctx
  const messagesRaw = parsed.data.messages as ChatMessage[]
  const storedConfig = await getResolvedAIProviderConfig()

  const resolvedApiKey = apiKey?.trim() || storedConfig.apiKey
  if (!resolvedApiKey) {
    return NextResponse.json(
      { error: "AI is not configured." },
      { status: 503 }
    )
  }

  const resolvedEndpoint = normalizeAIEndpoint(
    endpoint || storedConfig.endpoint || DEFAULT_AI_ENDPOINT
  )
  const resolvedModelId = modelId?.trim() || storedConfig.model

  if (!resolvedModelId) {
    return NextResponse.json(
      { error: "Select an AI model in Settings." },
      { status: 400 }
    )
  }

  const editor = createSlateEditor({
    plugins: BaseEditorKit,
    selection: selection as SlateEditor["selection"],
    value: children as Value,
  })

  const isSelecting = editor.api.isExpanded()

  const provider = createOpenAICompatible({
    apiKey: resolvedApiKey,
    baseURL: resolvedEndpoint,
    name: "spacedo-ai",
  })
  const languageModel = provider(resolvedModelId)

  try {
    const stream = createUIMessageStream<ChatMessage>({
      execute: async ({ writer }) => {
        let toolName = toolNameParam

        if (!toolName) {
          const prompt = getChooseToolPrompt({
            isSelecting,
            messages: messagesRaw,
          })

          const enumOptions = isSelecting
            ? ["generate", "edit", "comment"]
            : ["generate", "comment"]

          const { output: AIToolName } = await generateText({
            model: languageModel,
            output: Output.choice({ options: enumOptions }),
            prompt,
          })

          writer.write({
            data: AIToolName as ToolName,
            type: "data-toolName",
          })

          toolName = AIToolName as ToolName
        }

        const tools = {
          comment: getCommentTool(editor, {
            messagesRaw,
            model: languageModel,
            writer,
          }),
          table: getTableTool(editor, {
            messagesRaw,
            model: languageModel,
            writer,
          }),
        }

        const result = streamText({
          experimental_transform: markdownJoinerTransform(),
          model: languageModel,
          // Not used
          prompt: "",
          tools,
          prepareStep: async (step) => {
            if (toolName === "comment") {
              return {
                ...step,
                toolChoice: { toolName: "comment", type: "tool" },
              }
            }

            if (toolName === "edit") {
              const [editPrompt, editType] = getEditPrompt(editor, {
                isSelecting,
                messages: messagesRaw,
              })

              // Table editing uses the table tool
              if (editType === "table") {
                return {
                  ...step,
                  toolChoice: { toolName: "table", type: "tool" },
                }
              }

              return {
                ...step,
                activeTools: [],
                model: languageModel,
                messages: [
                  {
                    content: editPrompt,
                    role: "user",
                  },
                ],
              }
            }

            if (toolName === "generate") {
              const generatePrompt = getGeneratePrompt(editor, {
                isSelecting,
                messages: messagesRaw,
              })

              return {
                ...step,
                activeTools: [],
                messages: [
                  {
                    content: generatePrompt,
                    role: "user",
                  },
                ],
                model: languageModel,
              }
            }
          },
        })

        writer.merge(
          toUIMessageStream({
            sendFinish: false,
            stream: result.stream,
            tools,
          })
        )
      },
    })

    return createUIMessageStreamResponse({ stream })
  } catch {
    return NextResponse.json(
      { error: "Failed to process AI request" },
      { status: 500 }
    )
  }
}

const getCommentTool = (
  editor: SlateEditor,
  {
    messagesRaw,
    model,
    writer,
  }: {
    messagesRaw: ChatMessage[]
    model: LanguageModel
    writer: UIMessageStreamWriter<ChatMessage>
  }
) =>
  tool({
    description: "Comment on the content",
    inputSchema: z.object({}),
    strict: true,
    execute: async () => {
      const commentSchema = z.object({
        blockId: z
          .string()
          .describe(
            "The id of the starting block. If the comment spans multiple blocks, use the id of the first block."
          ),
        comment: z
          .string()
          .describe("A brief comment or explanation for this fragment."),
        content: z
          .string()
          .describe(
            String.raw`The original document fragment to be commented on.It can be the entire block, a small part within a block, or span multiple blocks. If spanning multiple blocks, separate them with two \n\n.`
          ),
      })

      const { elementStream } = streamText({
        model,
        output: Output.array<z.infer<typeof commentSchema>>({
          element: commentSchema,
        }),
        prompt: getCommentPrompt(editor, {
          messages: messagesRaw,
        }),
      })

      for await (const comment of elementStream) {
        writer.write({
          id: nanoid(),
          data: {
            comment,
            status: "streaming",
          },
          type: "data-comment",
        })
      }

      writer.write({
        id: nanoid(),
        data: {
          comment: null,
          status: "finished",
        },
        type: "data-comment",
      })
    },
  })

const getTableTool = (
  editor: SlateEditor,
  {
    messagesRaw,
    model,
    writer,
  }: {
    messagesRaw: ChatMessage[]
    model: LanguageModel
    writer: UIMessageStreamWriter<ChatMessage>
  }
) =>
  tool({
    description: "Edit table cells",
    inputSchema: z.object({}),
    strict: true,
    execute: async () => {
      const cellUpdateSchema = z.object({
        content: z
          .string()
          .describe(
            String.raw`The new content for the cell. Can contain multiple paragraphs separated by \n\n.`
          ),
        id: z.string().describe("The id of the table cell to update."),
      })

      const { elementStream } = streamText({
        model,
        output: Output.array<z.infer<typeof cellUpdateSchema>>({
          element: cellUpdateSchema,
        }),
        prompt: buildEditTableMultiCellPrompt(editor, messagesRaw),
      })

      for await (const cellUpdate of elementStream) {
        writer.write({
          id: nanoid(),
          data: {
            cellUpdate,
            status: "streaming",
          },
          type: "data-table",
        })
      }

      writer.write({
        id: nanoid(),
        data: {
          cellUpdate: null,
          status: "finished",
        },
        type: "data-table",
      })
    },
  })
