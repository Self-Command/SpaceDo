import { createOpenAICompatible } from "@ai-sdk/openai-compatible"
import {
  convertToModelMessages,
  stepCountIs,
  streamText,
  type UIMessage,
} from "ai"
import { z } from "zod"

import { CHAT_ENDPOINT, CHAT_MODEL } from "@/features/chat/config"
import { getCorpus } from "@/features/chat/corpus"
import { ChatProviderError, resolveChatModel } from "@/features/chat/lib/models"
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
import {
  DEFAULT_CONTENT_CONFIG,
  type ChatSettings,
} from "@/features/content/content-config"
import { getPublicProfile } from "@/features/content/public-content"
import { getPublicFeatureFlags } from "@/features/content/site-config-content"
import { getContentConfig } from "@/features/portfolio/data/queries"

export const dynamic = "force-dynamic"
export const maxDuration = 60

const limiters = new Map<string, ReturnType<typeof createRateLimiter>>()

function getLimiter(settings: ChatSettings) {
  const key = `${settings.rateLimitRequests}:${settings.rateLimitWindowMs}`
  let limiter = limiters.get(key)

  if (!limiter) {
    limiter = createRateLimiter({
      requests: settings.rateLimitRequests || RATE_LIMIT.requests,
      windowMs: settings.rateLimitWindowMs || RATE_LIMIT.windowMs,
    })
    limiters.set(key, limiter)
  }

  return limiter
}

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

function pruneHistory(messages: UIMessage[], limit: number) {
  return messages.slice(-limit).map((message) => ({
    ...message,
    parts: message.parts.filter((part) => part.type === "text"),
  }))
}

export async function POST(request: Request) {
  let settings = DEFAULT_CONTENT_CONFIG.chat
  try {
    settings = (await getContentConfig()).chat
  } catch {
    // The public fallback remains usable while the CMS database is unavailable.
  }

  const apiKey =
    settings.apiKey.trim() || process.env.OPENROUTER_API_KEY?.trim()
  if (!settings.enabled || !apiKey) {
    return problem("unavailable", 503)
  }

  const limiter = getLimiter(settings)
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
  const maxMessageLength =
    settings.maxMessageLength > 0
      ? settings.maxMessageLength
      : MAX_MESSAGE_LENGTH
  if (latest.role === "user" && textOf(latest).length > maxMessageLength) {
    return problem("error", 413)
  }

  const assistantTurns = messages.filter(
    (message) => message.role === "assistant"
  ).length
  if (
    assistantTurns >=
    (settings.maxTurnsPerSession > 0
      ? settings.maxTurnsPerSession
      : MAX_TURNS_PER_SESSION)
  ) {
    return problem("sessionEnded", 429)
  }

  const locale: ChatLocale = parsed.data.locale === "en" ? "en" : "zh"
  const [profile, features] = await Promise.all([
    getPublicProfile(locale),
    getPublicFeatureFlags(),
  ])
  const entries = getCorpus(locale, { features, profile })
  const prompt = await loadSystemPrompt(locale, entries, settings.systemPrompt)
  const retrieved: typeof entries = []

  const endpoint = settings.endpoint.trim() || CHAT_ENDPOINT
  let modelId: string
  try {
    modelId = await resolveChatModel(
      endpoint,
      apiKey,
      settings.model.trim() || CHAT_MODEL
    )
  } catch (error) {
    if (error instanceof ChatProviderError && error.code === "providerAuth") {
      return problem("providerAuth", 502)
    }
    return problem("providerUnavailable", 502)
  }
  const provider = createOpenAICompatible({
    apiKey,
    baseURL: endpoint,
    name: "space-do-chat",
  })
  const model = provider(modelId)
  const maxHistoryMessages =
    settings.maxHistoryMessages > 0
      ? settings.maxHistoryMessages
      : MAX_HISTORY_MESSAGES
  const maxOutputTokens =
    settings.maxOutputTokens > 0 ? settings.maxOutputTokens : MAX_OUTPUT_TOKENS
  const maxSteps = settings.maxSteps > 0 ? settings.maxSteps : MAX_STEPS

  const result = streamText({
    model,
    system: prompt.text,
    messages: await convertToModelMessages(
      pruneHistory(messages, maxHistoryMessages)
    ),
    tools: createChatTools(entries, (read) => retrieved.push(...read)),
    stopWhen: stepCountIs(maxSteps),
    temperature: 0.3,
    maxOutputTokens,
    prepareStep: ({ stepNumber }) =>
      stepNumber === maxSteps - 1 ? { activeTools: [] } : {},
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
