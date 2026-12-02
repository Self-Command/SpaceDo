"use client"

import * as React from "react"

import { useAIEditorAssistant } from "@/features/admin/editor-ai/ai-assistant-provider"

import { ToolbarButton } from "./toolbar"

export function AIToolbarButton(
  props: React.ComponentProps<typeof ToolbarButton>
) {
  const { open } = useAIEditorAssistant()

  return (
    <ToolbarButton
      {...props}
      onClick={() => {
        open()
      }}
      onMouseDown={(e) => {
        e.preventDefault()
      }}
    />
  )
}
