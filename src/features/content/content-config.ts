export type ResumeSettings = {
  enabled: boolean
  headlineZh: string
  headlineEn: string
  summaryZh: string
  summaryEn: string
  skillsZh: string[]
  skillsEn: string[]
  showExperience: boolean
  showProjects: boolean
  showEducation: boolean
  showSkills: boolean
  showContact: boolean
}

export type AnalyticsSettings = {
  enabled: boolean
  wakatimeEnabled: boolean
  wakatimeApiKey: string
  insightsEnabled: boolean
  showTopPages: boolean
  openpanelProjectId: string
  openpanelClientId: string
  openpanelClientSecret: string
}

export type ChatSettings = {
  enabled: boolean
  endpoint: string
  apiKey: string
  model: string
  systemPrompt: string
  maxTurnsPerSession: number
  maxMessageLength: number
  maxHistoryMessages: number
  maxOutputTokens: number
  maxSteps: number
  rateLimitRequests: number
  rateLimitWindowMs: number
}

export type ContentConfig = {
  resume: ResumeSettings
  analytics: AnalyticsSettings
  chat: ChatSettings
}

export const DEFAULT_CONTENT_CONFIG: ContentConfig = {
  resume: {
    enabled: true,
    headlineZh: "",
    headlineEn: "",
    summaryZh: "",
    summaryEn: "",
    skillsZh: [],
    skillsEn: [],
    showExperience: true,
    showProjects: true,
    showEducation: true,
    showSkills: true,
    showContact: true,
  },
  analytics: {
    enabled: true,
    wakatimeEnabled: true,
    wakatimeApiKey: "",
    insightsEnabled: true,
    showTopPages: true,
    openpanelProjectId: "",
    openpanelClientId: "",
    openpanelClientSecret: "",
  },
  chat: {
    enabled: true,
    endpoint: "https://openrouter.ai/api/v1",
    apiKey: "",
    model: "",
    systemPrompt: "",
    maxTurnsPerSession: 10,
    maxMessageLength: 1_000,
    maxHistoryMessages: 10,
    maxOutputTokens: 2_000,
    maxSteps: 3,
    rateLimitRequests: 20,
    rateLimitWindowMs: 3_600_000,
  },
}

function mergeSection<T extends object>(value: unknown, fallback: T): T {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return fallback
  }

  return { ...fallback, ...value } as T
}

export function mergeContentConfig(value: unknown): ContentConfig {
  const source =
    value && typeof value === "object" && !Array.isArray(value)
      ? (value as Partial<ContentConfig>)
      : {}

  return {
    resume: mergeSection(source.resume, DEFAULT_CONTENT_CONFIG.resume),
    analytics: mergeSection(source.analytics, DEFAULT_CONTENT_CONFIG.analytics),
    chat: mergeSection(source.chat, DEFAULT_CONTENT_CONFIG.chat),
  }
}
