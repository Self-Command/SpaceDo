"use server"

import { revalidatePath } from "next/cache"

import {
  invalidResult,
  refreshPortfolio,
  type ActionResult,
} from "@/features/admin/lib/actions"
import { requireAdmin } from "@/features/admin/lib/session"
import { updateSiteSettings } from "@/features/admin/lib/site-settings"
import { pickBestModelMatch } from "@/features/chat/lib/model-match"
import { fetchChatModels } from "@/features/chat/lib/models"
import { mergeContentConfig } from "@/features/content/content-config"
import type {
  AnalyticsSettings,
  ChatSettings,
  ResumeSettings,
} from "@/features/content/content-config"
import { encryptContentSecrets } from "@/features/content/content-secrets"
import { getContentConfig } from "@/features/portfolio/data/queries"

import {
  analyticsSettingsSchema,
  chatSettingsSchema,
  resumeSettingsSchema,
} from "./schema"

async function saveSection<T>(
  section: "resume" | "analytics" | "chat",
  value: T
) {
  await requireAdmin()
  const current = mergeContentConfig(await getContentConfig())
  const next = { ...current, [section]: value }
  const persisted = encryptContentSecrets(next)

  await updateSiteSettings({ contentConfig: persisted })

  refreshPortfolio("/console/" + section)
  for (const path of [
    "/resume",
    "/en/resume",
    "/stats",
    "/en/stats",
    "/insights",
    "/en/insights",
    "/chat",
    "/en/chat",
  ]) {
    revalidatePath(path)
  }
  return { ok: true } as const
}

export async function saveResumeSettingsAction(
  value: ResumeSettings
): Promise<ActionResult> {
  const parsed = resumeSettingsSchema.safeParse(value)
  if (!parsed.success) return invalidResult(parsed.error)
  return saveSection("resume", parsed.data)
}

export async function saveAnalyticsSettingsAction(
  value: AnalyticsSettings
): Promise<ActionResult> {
  const parsed = analyticsSettingsSchema.safeParse(value)
  if (!parsed.success) return invalidResult(parsed.error)
  const current = await getContentConfig()
  return saveSection("analytics", {
    ...parsed.data,
    openpanelClientSecret:
      parsed.data.openpanelClientSecret ||
      current.analytics.openpanelClientSecret,
    wakatimeApiKey:
      parsed.data.wakatimeApiKey || current.analytics.wakatimeApiKey,
  })
}

export async function saveChatSettingsAction(
  value: ChatSettings
): Promise<ActionResult> {
  const parsed = chatSettingsSchema.safeParse(value)
  if (!parsed.success) return invalidResult(parsed.error)
  const current = await getContentConfig()
  const apiKey = parsed.data.apiKey || current.chat.apiKey
  const endpoint = parsed.data.endpoint || current.chat.endpoint

  let models: string[]
  try {
    models = await fetchChatModels(endpoint, apiKey, { refresh: true })
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof Error
          ? error.message
          : "Could not validate the chat provider.",
    }
  }

  const model = pickBestModelMatch(parsed.data.model, models) ?? models[0] ?? ""
  if (!model) {
    return {
      ok: false,
      error: "The provider returned no tool-capable models.",
    }
  }

  return saveSection("chat", {
    ...parsed.data,
    apiKey,
    model,
  })
}
