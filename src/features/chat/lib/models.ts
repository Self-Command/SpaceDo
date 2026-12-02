import "server-only"

import { createHash } from "node:crypto"

import { normalizeAIEndpoint } from "@/registry/components/editor/ai-provider"

import { CHAT_ENDPOINT } from "../config"
import { pickBestModelMatch } from "./model-match"

type ModelPayload = {
  id?: unknown
  model?: unknown
  name?: unknown
  supported_parameters?: unknown
}

type CacheEntry = {
  expiresAt: number
  models: string[]
}

const CACHE_TTL_MS = 10 * 60_000
const modelCache = new Map<string, CacheEntry>()

export class ChatProviderError extends Error {
  constructor(
    message: string,
    readonly code: "providerAuth" | "providerUnavailable"
  ) {
    super(message)
    this.name = "ChatProviderError"
  }
}

function cacheKey(endpoint: string, apiKey: string) {
  const keyHash = createHash("sha256").update(apiKey).digest("hex").slice(0, 16)
  return `${endpoint}:${keyHash}`
}

function payloadModels(payload: unknown): ModelPayload[] {
  if (Array.isArray(payload)) return payload as ModelPayload[]
  if (!payload || typeof payload !== "object") return []

  const value = payload as { data?: unknown; models?: unknown }
  if (Array.isArray(value.data)) return value.data as ModelPayload[]
  if (Array.isArray(value.models)) return value.models as ModelPayload[]
  return []
}

function modelId(model: unknown) {
  if (typeof model === "string") return model.trim()
  if (!model || typeof model !== "object") return ""

  const value = model as ModelPayload
  return (
    [value.id, value.name, value.model]
      .find((candidate): candidate is string => typeof candidate === "string")
      ?.trim() ?? ""
  )
}

function supportsTools(model: unknown) {
  if (!model || typeof model !== "object") return true
  const parameters = (model as ModelPayload).supported_parameters
  if (!Array.isArray(parameters)) return true
  return parameters.includes("tools")
}

export function normalizeChatEndpoint(endpoint?: string) {
  return normalizeAIEndpoint(endpoint?.trim() || CHAT_ENDPOINT)
}

export async function fetchChatModels(
  endpoint: string,
  apiKey: string,
  options: { refresh?: boolean } = {}
) {
  const normalizedEndpoint = normalizeChatEndpoint(endpoint)
  const key = apiKey.trim()
  if (!key) throw new Error("Configure the API key first.")

  const cacheId = cacheKey(normalizedEndpoint, key)
  const cached = modelCache.get(cacheId)
  if (!options.refresh && cached && cached.expiresAt > Date.now()) {
    return cached.models
  }

  const response = await fetch(`${normalizedEndpoint}/models`, {
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${key}`,
    },
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  })

  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new ChatProviderError(
        "The provider rejected the API key.",
        "providerAuth"
      )
    }

    throw new ChatProviderError(
      `The provider returned HTTP ${response.status}.`,
      "providerUnavailable"
    )
  }

  const rawModels = payloadModels(await response.json())
  const models = [
    ...new Set(
      rawModels
        .filter((model) => supportsTools(model))
        .map(modelId)
        .filter((id) => id && !id.toLowerCase().includes(":batch"))
    ),
  ].sort((a, b) => a.localeCompare(b))

  modelCache.set(cacheId, {
    expiresAt: Date.now() + CACHE_TTL_MS,
    models,
  })

  return models
}

export async function resolveChatModel(
  endpoint: string,
  apiKey: string,
  configured: string
) {
  const value = configured.trim()
  // Provider-qualified ids are already specific. Runtime lookup is reserved
  // for legacy aliases such as "deepseek-flash" that cannot be sent directly.
  if (value.includes("/")) return value

  let models: string[]

  try {
    models = await fetchChatModels(endpoint, apiKey)
  } catch (error) {
    if (error instanceof ChatProviderError && error.code === "providerAuth") {
      throw error
    }
    return value
  }

  if (models.length === 0) return value
  if (value && models.includes(value)) return value

  const match = pickBestModelMatch(value, models)
  if (match) {
    console.warn(
      `[chat] configured model "${value || "(empty)"}" is unavailable; using "${match}"`
    )
    return match
  }

  const fallback =
    models.find((id) => id === process.env.CHAT_MODEL_OVERRIDE?.trim()) ??
    models.find((id) => id.toLowerCase().includes(":free")) ??
    models[0]

  if (fallback) {
    console.warn(
      `[chat] configured model "${value || "(empty)"}" is unavailable; using fallback "${fallback}"`
    )
  }

  return fallback ?? value
}
