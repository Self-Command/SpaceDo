export type AIProviderConfig = {
  endpoint: string
  apiKey: string
  model: string
}

export const DEFAULT_AI_ENDPOINT = "https://openrouter.ai/api/v1"
export const AI_PROVIDER_STORAGE_KEY = [
  "spacedo",
  "ai",
  "provider",
  "config",
  "v1",
].join(".")

export function normalizeAIEndpoint(endpoint: string) {
  return endpoint.trim().replace(/\/+$/, "")
}

export function loadAIProviderConfig(): AIProviderConfig {
  const fallback: AIProviderConfig = {
    endpoint: DEFAULT_AI_ENDPOINT,
    apiKey: "",
    model: "",
  }

  if (typeof window === "undefined") return fallback

  try {
    const value = window.localStorage.getItem(AI_PROVIDER_STORAGE_KEY)
    if (!value) return fallback

    const parsed = JSON.parse(value) as Partial<AIProviderConfig>
    return {
      endpoint: normalizeAIEndpoint(parsed.endpoint || DEFAULT_AI_ENDPOINT),
      apiKey: parsed.apiKey?.trim() ?? "",
      model: parsed.model?.trim() ?? "",
    }
  } catch {
    return fallback
  }
}

export function saveAIProviderConfig(config: AIProviderConfig) {
  if (typeof window === "undefined") return

  window.localStorage.setItem(
    AI_PROVIDER_STORAGE_KEY,
    JSON.stringify({
      ...config,
      endpoint: normalizeAIEndpoint(config.endpoint),
    })
  )
}
