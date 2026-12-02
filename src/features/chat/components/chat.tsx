"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport, type UIMessage } from "ai"
import { useTranslations } from "next-intl"

import { cn } from "@/lib/utils"

import { containsPromptLeak, sanitizeAssistantText } from "../lib/sanitize"
import { ChatComposer } from "./chat-composer"
import { ChatMarkdown } from "./chat-markdown"

function textOf(message: UIMessage) {
  return message.parts
    .filter((part) => part.type === "text")
    .map((part) => ("text" in part ? part.text : ""))
    .join("")
}

function errorCode(error: Error | undefined) {
  if (!error) return null
  if (error.message.includes("providerAuth")) return "providerAuth"
  if (error.message.includes("providerUnavailable"))
    return "providerUnavailable"
  try {
    const parsed = JSON.parse(error.message) as { error?: unknown }
    return typeof parsed.error === "string" ? parsed.error : "generic"
  } catch {
    return "generic"
  }
}

function readSuggestions(metadata: unknown) {
  if (typeof metadata !== "object" || metadata === null) return []
  const value = (metadata as { suggestions?: unknown }).suggestions
  if (!Array.isArray(value)) return []
  return value.filter((item): item is string => typeof item === "string")
}

export function Chat({ locale }: { locale: "zh" | "en" }) {
  const t = useTranslations("chat")
  const transport = useMemo(
    () =>
      new DefaultChatTransport({
        api: "/api/chat",
        body: { locale },
      }),
    [locale]
  )
  const { messages, sendMessage, status, error, stop, setMessages } = useChat({
    transport,
  })
  const [input, setInput] = useState("")
  const listRef = useRef<HTMLDivElement>(null)
  const isBusy = status === "submitted" || status === "streaming"
  const code = errorCode(error)
  const errorKey =
    code === "unavailable" ||
    code === "rateLimited" ||
    code === "sessionEnded" ||
    code === "blocked" ||
    code === "providerAuth" ||
    code === "providerUnavailable"
      ? code
      : "generic"
  const errorMessage = code ? t(`errors.${errorKey}`) : null
  const last = messages.at(-1)
  const lastSuggestions = readSuggestions(last?.metadata)
  const asked = messages
    .filter((message) => message.role === "user")
    .map(textOf)

  const openers = [
    t("suggestions.projects"),
    t("suggestions.experience"),
    t("suggestions.stack"),
    t("suggestions.writing"),
  ].filter((question) => !asked.includes(question))

  useEffect(() => {
    const list = listRef.current
    if (list) list.scrollTop = list.scrollHeight
  }, [messages, isBusy])

  const send = (value: string) => {
    const trimmed = value.trim()
    if (!trimmed || isBusy) return
    void sendMessage({ text: trimmed })
    setInput("")
  }

  return (
    <div className="screen-line-top screen-line-bottom border-x border-line">
      <div className="flex h-[min(64vh,42rem)] min-h-96 flex-col">
        <div
          ref={listRef}
          role="log"
          className="flex-1 space-y-5 overflow-y-auto p-4"
        >
          {messages.length === 0 && (
            <div className="flex h-full flex-col justify-center gap-4">
              <p className="max-w-xl text-sm text-muted-foreground">
                {t("description")}
              </p>
              <div className="flex flex-wrap gap-2">
                {openers.slice(0, 4).map((question) => (
                  <button
                    key={question}
                    type="button"
                    className="rounded-full border border-line px-3 py-1.5 text-left text-xs text-muted-foreground transition-colors hover:bg-accent-muted hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
                    onClick={() => send(question)}
                  >
                    {question}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((message) => {
            const text = textOf(message)
            const assistant = message.role === "assistant"
            const blocked =
              assistant && !sanitizeAssistantText(text) && Boolean(text.trim())

            return (
              <div
                key={message.id}
                className={cn("max-w-[88%]", assistant ? "mr-auto" : "ml-auto")}
              >
                <p className="mb-1.5 font-mono text-[10px] tracking-wider text-muted-foreground uppercase">
                  {assistant ? t("assistant") : t("you")}
                </p>
                <div
                  className={cn(
                    "rounded-xl px-3 py-2 text-sm/6",
                    assistant
                      ? "border border-line bg-background"
                      : "bg-accent-muted text-foreground"
                  )}
                >
                  {assistant ? (
                    <div className="prose prose-sm max-w-none text-sm dark:prose-invert prose-p:first:mt-0 prose-p:last:mb-0">
                      {blocked || containsPromptLeak(text) ? (
                        <p>{t("errors.blocked")}</p>
                      ) : (
                        <ChatMarkdown>{text}</ChatMarkdown>
                      )}
                    </div>
                  ) : (
                    <p className="whitespace-pre-wrap">{text}</p>
                  )}
                </div>
              </div>
            )
          })}

          {isBusy && (
            <p className="animate-pulse font-mono text-xs text-muted-foreground">
              {t("thinking")}
            </p>
          )}

          {!isBusy && lastSuggestions.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {lastSuggestions.slice(0, 3).map((question) => (
                <button
                  key={question}
                  type="button"
                  className="rounded-full border border-line px-3 py-1.5 text-left text-xs text-muted-foreground transition-colors hover:bg-accent-muted hover:text-foreground"
                  onClick={() => send(question)}
                >
                  {question}
                </button>
              ))}
            </div>
          )}

          {errorMessage && (
            <p className="font-mono text-sm text-muted-foreground">
              {errorMessage}
            </p>
          )}
        </div>

        <ChatComposer
          value={input}
          onChange={setInput}
          onSubmit={() => send(input)}
          onStop={stop}
          isBusy={isBusy}
          disabled={isBusy}
          placeholder={t("input.placeholder")}
          label={t("input.label")}
          sendLabel={t("input.send")}
          stopLabel={t("input.stop")}
          hint={t("input.hint")}
        />
      </div>

      {messages.length > 0 && (
        <div className="screen-line-top flex justify-end px-3 py-2">
          <button
            type="button"
            className="font-mono text-xs text-muted-foreground underline underline-offset-3 hover:text-foreground"
            onClick={() => {
              setMessages([])
              setInput("")
            }}
          >
            {t("clear")}
          </button>
        </div>
      )}
    </div>
  )
}
