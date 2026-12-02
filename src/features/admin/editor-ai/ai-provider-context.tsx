"use client"

import { createContext, useContext } from "react"

import type { AIProviderConfig } from "@/registry/components/editor/ai-provider"

export type AIProviderContextValue = {
  config: AIProviderConfig
  saveConfig: (config: AIProviderConfig) => void
}

export const AIProviderContext = createContext<AIProviderContextValue | null>(
  null
)

export function useAIProviderSettings() {
  const value = useContext(AIProviderContext)
  if (!value) {
    throw new Error(
      "useAIProviderSettings must be used inside AIEditorAssistant"
    )
  }
  return value
}
