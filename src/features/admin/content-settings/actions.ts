"use server"

import { revalidatePath } from "next/cache"
import { getDb, schema } from "@/db"
import { eq } from "drizzle-orm"

import {
  invalidResult,
  refreshPortfolio,
  type ActionResult,
} from "@/features/admin/lib/actions"
import { requireAdmin } from "@/features/admin/lib/session"
import { mergeContentConfig } from "@/features/content/content-config"
import type {
  AnalyticsSettings,
  ChatSettings,
  ResumeSettings,
} from "@/features/content/content-config"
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

  await getDb()
    .update(schema.siteSettings)
    .set({ contentConfig: next })
    .where(eq(schema.siteSettings.id, 1))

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
  return saveSection("chat", {
    ...parsed.data,
    apiKey: parsed.data.apiKey || current.chat.apiKey,
  })
}
