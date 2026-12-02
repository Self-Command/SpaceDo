import { z } from "zod"

export const resumeSettingsSchema = z.object({
  enabled: z.boolean(),
  headlineZh: z.string().max(300),
  headlineEn: z.string().max(300),
  summaryZh: z.string().max(8_000),
  summaryEn: z.string().max(8_000),
  skillsZh: z.array(z.string().trim().min(1)).max(100),
  skillsEn: z.array(z.string().trim().min(1)).max(100),
  showExperience: z.boolean(),
  showProjects: z.boolean(),
  showEducation: z.boolean(),
  showSkills: z.boolean(),
  showContact: z.boolean(),
})

export const analyticsSettingsSchema = z.object({
  enabled: z.boolean(),
  wakatimeEnabled: z.boolean(),
  wakatimeApiKey: z.string().max(4_096),
  insightsEnabled: z.boolean(),
  showTopPages: z.boolean(),
  openpanelProjectId: z.string().max(512),
  openpanelClientId: z.string().max(512),
  openpanelClientSecret: z.string().max(4_096),
})

export const chatSettingsSchema = z.object({
  enabled: z.boolean(),
  endpoint: z.string().max(2_000),
  apiKey: z.string().max(4_096),
  model: z.string().max(500),
  systemPrompt: z.string().max(20_000),
  maxTurnsPerSession: z.number().int().min(1).max(100),
  maxMessageLength: z.number().int().min(1).max(100_000),
  maxHistoryMessages: z.number().int().min(1).max(100),
  maxOutputTokens: z.number().int().min(16).max(100_000),
  maxSteps: z.number().int().min(1).max(20),
  rateLimitRequests: z.number().int().min(1).max(10_000),
  rateLimitWindowMs: z.number().int().min(1_000).max(86_400_000),
})
