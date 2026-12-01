import { createOpenRouter } from "@openrouter/ai-sdk-provider"
import {
  convertToModelMessages,
  stepCountIs,
  streamText,
  type UIMessage,
} from "ai"
import { z } from "zod"

import { CHAT_MODEL } from "@/features/chat/config"
import { getCorpus } from "@/features/chat/corpus"
import { loadSystemPrompt } from "@/features/chat/lib/prompt"
import { createRateLimiter, getClientIp } from "@/features/chat/lib/rate-limit"
import { createChatTools } from "@/features/chat/lib/tools"
import {
  MAX_HISTORY_MESSAGES,
  MAX_MESSAGE_LENGTH,
  MAX_OUTPUT_TOKENS,
  MAX_STEPS,
  MAX_TURNS_PER_SESSION,
  RATE_LIMIT,
} from "@/features/chat/limits"
import type { ChatLocale } from "@/features/chat/types"

export const dynamic = "force-dynamic"
export const maxDuration = 60

const limiter = createRateLimiter(RATE_LIMIT)

const requestSchema = z.object({
  locale: z.enum(["zh", "en"]).optional(),
  messages: z.array(z.unknown()).min(1).max(100),
})

function problem(code: string, status: number, headers?: HeadersInit) {
  return Response.json({ error: code }, { status, headers })
}

function textOf(message: UIMessage) {
  return message.parts
    .filter((part) => part.type === "text")
    .map((part) => ("text" in part ? part.text : ""))
    .join("")
}

function pruneHistory(messages: UIMessage[]) {
  return messages.slice(-MAX_HISTORY_MESSAGES).map((message) => ({
    ...message,
    parts: message.parts.filter((part) => part.type === "text"),
  }))
}

export async function POST(request: Request) {
  if (!process.env.OPENROUTER_API_KEY) {
    return problem("unavailable", 503)
  }

  const limited = limiter.check(getClientIp(request))
  if (!limited.allowed) {
    return problem("rateLimited", 429, {
      "Retry-After": String(limited.retryAfter),
    })
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return problem("error", 400)
  }

  const parsed = requestSchema.safeParse(body)
  if (!parsed.success) {
    return problem("error", 400)
  }

  const messages = parsed.data.messages as UIMessage[]
  const latest = messages[messages.length - 1]
  if (latest.role === "user" && textOf(latest).length > MAX_MESSAGE_LENGTH) {
    return problem("error", 413)
  }

  const assistantTurns = messages.filter(
    (message) => message.role === "assistant"
  ).length
  if (assistantTurns >= MAX_TURNS_PER_SESSION) {
    return problem("sessionEnded", 429)
  }

  const locale: ChatLocale = parsed.data.locale === "en" ? "en" : "zh"
  const entries = getCorpus(locale)
  const prompt = await loadSystemPrompt(locale, entries)
  const retrieved: typeof entries = []

  const model = createOpenRouter({
    apiKey: process.env.OPENROUTER_API_KEY,
  })(CHAT_MODEL)

  const result = streamText({
    model,
    system: prompt.text,
    messages: await convertToModelMessages(pruneHistory(messages)),
    tools: createChatTools(entries, (read) => retrieved.push(...read)),
    stopWhen: stepCountIs(MAX_STEPS),
    temperature: 0.3,
    maxOutputTokens: MAX_OUTPUT_TOKENS,
    prepareStep: ({ stepNumber }) =>
      stepNumber === MAX_STEPS - 1 ? { activeTools: [] } : {},
    onError: () => "error",
  })

  return result.toUIMessageStreamResponse({
    sendReasoning: false,
    messageMetadata: ({ part }) => {
      if (part.type !== "finish") return undefined

      const sources = [...new Set(retrieved.map((entry) => entry.url))].slice(
        0,
        4
      )
      const suggestions = retrieved
        .slice(0, 3)
        .map((entry) => entry.question)
        .filter((question, index, all) => all.indexOf(question) === index)

      return { sources, suggestions }
    },
  })
}
