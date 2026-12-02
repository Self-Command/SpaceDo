"use client"

import { useEffect, useRef, useState, type MouseEvent } from "react"
import { deserializeMd, serializeMd } from "@platejs/markdown"
import { createSlateEditor, type Descendant, type Value } from "platejs"
import { Plate, usePlateEditor } from "platejs/react"

import { cn } from "@/lib/utils"
import {
  EditorKit,
  type MyEditor,
} from "@/registry/blocks/editor-ai/components/editor/editor-kit"
import { BaseEditorKit } from "@/registry/components/editor/editor-base-kit"
import { TooltipProvider } from "@/registry/plate-ui/tooltip"
import { Editor, EditorContainer } from "@/registry/ui/editor"
import { AIEditorAssistantProvider } from "@/features/admin/editor-ai/ai-assistant-provider"

export type EditorLayout = "compact" | "full"

export type MarkdownEditorProps = {
  id?: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
  renderer?: "post" | "description"
  layout?: EditorLayout
}

const EMPTY_VALUE: Value = [
  {
    children: [{ text: "" }],
    type: "p",
  },
]

export function MarkdownEditor({
  id,
  value,
  onChange,
  placeholder,
  className,
  layout = "compact",
}: MarkdownEditorProps) {
  const lastMarkdown = useRef(value)
  const [markdownEditor] = useState(() =>
    createSlateEditor({
      plugins: BaseEditorKit,
      value: EMPTY_VALUE,
    })
  )
  const [initialValue] = useState(() =>
    deserializeMd(markdownEditor, value || "")
  )
  const editor = usePlateEditor<Value, (typeof EditorKit)[number]>({
    plugins: EditorKit,
    value: initialValue,
  })

  useEffect(() => {
    if (value === lastMarkdown.current) return

    lastMarkdown.current = value
    const nextValue = deserializeMd(markdownEditor, value || "") as Descendant[]

    editor.tf.replaceNodes(nextValue, { at: [] })
  }, [editor, markdownEditor, value])

  const handleChange = ({ editor }: { editor: MyEditor }) => {
    const markdown = serializeMd(editor)

    if (markdown === lastMarkdown.current) return

    lastMarkdown.current = markdown
    onChange(markdown)
  }

  const handleContainerMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    const target = event.target
    if (!(target instanceof HTMLElement)) return
    if (target.closest("[data-slate-editor]")) return
    if (
      target.closest(
        'button, a, input, textarea, select, [role="button"], [role="toolbar"]'
      )
    ) {
      return
    }

    event.preventDefault()
    editor.tf.focus({ edge: "endEditor" })
  }

  return (
    <div
      className={cn(
        "flex min-h-0 flex-col overflow-hidden rounded-xl border border-line bg-background shadow-xs",
        layout === "full" && "w-full shrink-0",
        className ?? (layout === "full" ? undefined : "min-h-96")
      )}
      style={
        layout === "full"
          ? {
              height:
                "clamp(32rem, calc(100svh - var(--header-height) - 13rem), 72rem)",
            }
          : undefined
      }
    >
      <AIEditorAssistantProvider editor={editor}>
        <TooltipProvider>
          <Plate editor={editor} onChange={handleChange}>
            <EditorContainer
              className="min-h-0 flex-1 overflow-y-auto"
              onMouseDown={handleContainerMouseDown}
            >
              <Editor
                id={id}
                className="min-h-full px-4 pt-3 pb-16 text-base"
                placeholder={placeholder}
                variant="none"
              />
            </EditorContainer>
          </Plate>
        </TooltipProvider>
      </AIEditorAssistantProvider>
    </div>
  )
}
