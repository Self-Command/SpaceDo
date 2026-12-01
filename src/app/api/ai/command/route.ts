import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"
import { createOpenRouter } from "@openrouter/ai-sdk-provider"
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

import { BaseEditorKit } from "@/registry/components/editor/editor-base-kit"
import type {
  ChatMessage,
  ToolName,
} from "@/registry/components/editor/use-chat"
import { markdownJoinerTransform } from "@/registry/lib/markdown-joiner-transform"
import { getAdminSession } from "@/features/admin/lib/session"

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
  model: z.string().trim().min(1).optional(),
})

export async function POST(req: NextRequest) {
  const session = await getAdminSession()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 })
  }

  const apiKey = process.env.OPENROUTER_API_KEY
  if (!apiKey) {
    return NextResponse.json(
      { error: "AI is not configured." },
      { status: 503 }
    )
  }

  const parsed = requestSchema.safeParse(await req.json())
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 })
  }

  const { ctx, model } = parsed.data
  const { children, selection, toolName: toolNameParam } = ctx
  const messagesRaw = parsed.data.messages as ChatMessage[]

  const editor = createSlateEditor({
    plugins: BaseEditorKit,
    selection: selection as SlateEditor["selection"],
    value: children as Value,
  })

  const isSelecting = editor.api.isExpanded()

  const openRouter = createOpenRouter({
    apiKey,
  })
  const getModel = (modelId?: string) =>
    openRouter(modelId || "openai/gpt-4o-mini")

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
          const modelId = model || "google/gemini-2.5-flash"

          const { output: AIToolName } = await generateText({
            model: getModel(modelId),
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
            model: getModel(model || "google/gemini-2.5-flash"),
            writer,
          }),
          table: getTableTool(editor, {
            messagesRaw,
            model: getModel(model || "google/gemini-2.5-flash"),
            writer,
          }),
        }

        const result = streamText({
          experimental_transform: markdownJoinerTransform(),
          model: getModel(model || "openai/gpt-4o-mini"),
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
                model:
                  editType === "selection"
                    ? //The selection task is more challenging, so we chose to use Gemini 2.5 Flash.
                      getModel(model || "google/gemini-2.5-flash")
                    : getModel(model || "openai/gpt-4o-mini"),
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
                model: getModel(model || "openai/gpt-4o-mini"),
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
