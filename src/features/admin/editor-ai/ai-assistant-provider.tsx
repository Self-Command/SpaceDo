"use client"

import * as React from "react"
import { AssistantChatTransport, useChatRuntime } from "@assistant-ui/ai-sdk"
import {
  AssistantRuntimeProvider,
  AuiConfig,
  Tools,
  useAssistantInstructions,
} from "@assistant-ui/react"
import { lastAssistantMessageIsCompleteWithToolCalls } from "ai"
import type { UIMessage } from "ai"
import type { PlateEditor } from "platejs/react"

import { AssistantModal } from "@/components/assistant-ui/elements/assistant-modal.aui"
import {
  DEFAULT_AI_ENDPOINT,
  loadAIProviderConfig,
  saveAIProviderConfig,
  type AIProviderConfig,
} from "@/registry/components/editor/ai-provider"

import { createEditorToolkit } from "./ai-editor-tools"
import {
  AIProviderContext,
  type AIProviderContextValue,
} from "./ai-provider-context"
import { AIProviderSettingsDialog } from "./ai-provider-settings"

type AIEditorAssistantContextValue = {
  open: () => void
}

const AIEditorAssistantContext =
  React.createContext<AIEditorAssistantContextValue | null>(null)

export function useAIEditorAssistant() {
  const value = React.useContext(AIEditorAssistantContext)
  if (!value) {
    throw new Error(
      "useAIEditorAssistant must be used inside AIEditorAssistantProvider"
    )
  }
  return value
}

export function AIEditorAssistantProvider({
  editor,
  children,
}: {
  editor: PlateEditor
  children: React.ReactNode
}) {
  const [open, setOpen] = React.useState(false)
  const [settingsOpen, setSettingsOpen] = React.useState(false)
  const [config, setConfig] = React.useState<AIProviderConfig>(() => {
    if (typeof window === "undefined") {
      return {
        endpoint: DEFAULT_AI_ENDPOINT,
        apiKey: "",
        model: "",
      }
    }

    return loadAIProviderConfig()
  })

  const transport = React.useMemo(
    () =>
      new AssistantChatTransport<UIMessage>({
        api: "/api/ai/assistant",
        body: () => ({
          aiProvider: config,
        }),
      }),
    [config]
  )

  const runtime = useChatRuntime<UIMessage>({
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls,
    transport,
  })

  const toolkit = React.useMemo(() => createEditorToolkit(editor), [editor])
  const auiConfig = React.useMemo(
    () => AuiConfig({ tools: Tools({ toolkit }) }),
    [toolkit]
  )

  const saveConfig = React.useCallback((next: AIProviderConfig) => {
    saveAIProviderConfig(next)
    setConfig(next)
  }, [])

  const contextValue = React.useMemo<AIProviderContextValue>(
    () => ({ config, saveConfig }),
    [config, saveConfig]
  )

  const assistantContext = React.useMemo(
    () => ({ open: () => setOpen(true) }),
    []
  )

  return (
    <AIProviderContext.Provider value={contextValue}>
      <AIEditorAssistantContext.Provider value={assistantContext}>
        <AssistantRuntimeProvider runtime={runtime} config={auiConfig}>
          <EditorInstructions />
          <AssistantModal
            hideTrigger={false}
            open={open}
            onOpenChange={setOpen}
            onOpenSettings={() => setSettingsOpen(true)}
          />
          <AIProviderSettingsDialog
            open={settingsOpen}
            onOpenChange={setSettingsOpen}
          />
          {children}
        </AssistantRuntimeProvider>
      </AIEditorAssistantContext.Provider>
    </AIProviderContext.Provider>
  )
}

function EditorInstructions() {
  useAssistantInstructions(
    `You are the writing assistant inside a Markdown editor. Respond in the same language as the user; Chinese is the default.

Before editing, call get_editor_context. Never claim that you changed the document without calling apply_editor_change. For every edit, call apply_editor_change with the exact Markdown and a target: selection, cursor, or end. The tool will show a preview and wait for the user to confirm; do not bypass it. Keep existing Markdown structure unless the user asks for a rewrite. When the user asks to continue, polish, shorten, expand, translate, outline, or fix grammar, produce concrete Markdown rather than generic advice.`
  )

  return null
}
