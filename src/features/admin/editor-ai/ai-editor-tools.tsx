"use client"

import {
  defineToolkit,
  type ToolCallMessagePartProps,
} from "@assistant-ui/react"
import { deserializeMd, serializeMd } from "@platejs/markdown"
import { CheckIcon, FileTextIcon, SquarePenIcon, XIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import type { Descendant } from "platejs"
import type { PlateEditor } from "platejs/react"
import { z } from "zod"

import { Button } from "@/components/ui/button"

type ChangeTarget = "selection" | "cursor" | "end"

type ChangeArgs = {
  markdown: string
  target: ChangeTarget
  instruction?: string
}

type ChangeResult = {
  applied: boolean
  target: ChangeTarget
}

type ChangeInterrupt = {
  markdown: string
  target: ChangeTarget
}

const changeParameters = z.object({
  instruction: z
    .string()
    .optional()
    .describe("One short sentence describing the edit."),
  markdown: z
    .string()
    .min(1)
    .describe("The exact Markdown to insert or replace."),
  target: z
    .enum(["selection", "cursor", "end"])
    .describe(
      "Use selection to replace selected text, cursor to insert at the caret, or end to append."
    ),
})

const contextParameters = z.object({})

function ApplyChangeToolUI({
  interrupt,
  resume,
  result,
  status,
}: ToolCallMessagePartProps<ChangeArgs, ChangeResult>) {
  const t = useTranslations("admin")
  const payload = interrupt?.payload as ChangeInterrupt | undefined

  if (result?.applied) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-border/70 bg-muted/30 px-3 py-2 text-sm">
        <CheckIcon className="size-4 text-emerald-600" />
        {t("editorAi.applied")}
      </div>
    )
  }

  if (interrupt && payload) {
    return (
      <div className="overflow-hidden rounded-xl border border-border/80 bg-background shadow-xs">
        <div className="flex items-center gap-2 border-b border-border/70 px-3 py-2">
          <SquarePenIcon className="size-4 text-muted-foreground" />
          <div className="min-w-0 flex-1">
            <div className="text-sm font-medium">{t("editorAi.proposal")}</div>
            <div className="text-xs text-muted-foreground">
              {t(`editorAi.target.${payload.target}`)}
            </div>
          </div>
        </div>
        <pre className="max-h-48 overflow-auto bg-muted/30 p-3 font-mono text-xs whitespace-pre-wrap">
          {payload.markdown}
        </pre>
        <div className="flex justify-end gap-2 p-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => void resume(false)}
          >
            <XIcon className="size-3.5" />
            {t("editorAi.reject")}
          </Button>
          <Button type="button" size="sm" onClick={() => void resume(true)}>
            <CheckIcon className="size-3.5" />
            {t("editorAi.apply")}
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-center gap-2 rounded-lg border border-border/60 px-3 py-2 text-sm text-muted-foreground">
      <FileTextIcon className="size-4" />
      {status.type === "running"
        ? t("editorAi.working")
        : t("editorAi.waiting")}
    </div>
  )
}

function getMarkdown(editor: PlateEditor) {
  return serializeMd(editor)
}

function getSelection(editor: PlateEditor) {
  if (!editor.selection) return ""

  try {
    return editor.api.string(editor.selection)
  } catch {
    return ""
  }
}

function insertMarkdown(
  editor: PlateEditor,
  markdown: string,
  target: ChangeTarget
) {
  const nodes = deserializeMd(editor, markdown) as Descendant[]

  editor.tf.focus()

  if (target === "end") {
    editor.tf.insertNodes(nodes, { at: [editor.children.length] })
    return
  }

  editor.tf.insertFragment(nodes)
}

export function createEditorToolkit(editor: PlateEditor) {
  return defineToolkit({
    get_editor_context: {
      type: "frontend",
      description:
        "Read the current Markdown document and the selected text. Call this before editing so you never invent content.",
      parameters: contextParameters,
      execute: async () => {
        "use client"

        return {
          markdown: getMarkdown(editor),
          selectedText: getSelection(editor),
          hasSelection: Boolean(editor.selection && editor.api.isExpanded()),
          blockCount: editor.children.length,
        }
      },
      renderText: {
        running: "读取当前文档…",
        complete: "已读取当前文档",
      },
    },
    apply_editor_change: {
      type: "frontend",
      display: "standalone",
      description:
        "Propose a Markdown edit to the current editor. The user must confirm before it is applied. Use selection to replace selected text, cursor to insert at the caret, or end to append to the document.",
      parameters: changeParameters,
      execute: async (args, { human }) => {
        "use client"

        const confirmed = await human({
          markdown: args.markdown,
          target: args.target,
        })

        if (confirmed !== true) {
          return { applied: false, target: args.target }
        }

        insertMarkdown(editor, args.markdown, args.target)
        return { applied: true, target: args.target }
      },
      render: ApplyChangeToolUI,
    },
  })
}
