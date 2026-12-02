"use server"

import { z } from "zod"

import {
  refreshPortfolio,
  type ActionResult,
} from "@/features/admin/lib/actions"
import { requireAdmin } from "@/features/admin/lib/session"
import {
  setSiteConfigValue,
  type SiteConfigKey,
} from "@/features/site-config/values"

const keySchema = z.enum([
  "appearance",
  "features",
  "footer",
  "integrations",
  "navigation",
  "numbers",
  "recognition",
])

export async function saveSiteConfigAction(
  key: string,
  json: string
): Promise<ActionResult> {
  await requireAdmin()
  const parsedKey = keySchema.safeParse(key)
  if (!parsedKey.success) return { ok: false, error: "Unknown config key" }
  if (json.length > 200_000) return { ok: false, error: "Config is too large" }

  let value: unknown
  try {
    value = JSON.parse(json)
  } catch {
    return { ok: false, error: "Invalid JSON" }
  }

  if (
    (parsedKey.data === "numbers" || parsedKey.data === "recognition") &&
    !Array.isArray(value)
  ) {
    return { ok: false, error: `${parsedKey.data} must be an array` }
  }

  if (
    parsedKey.data !== "numbers" &&
    parsedKey.data !== "recognition" &&
    (value === null || typeof value !== "object" || Array.isArray(value))
  ) {
    return { ok: false, error: `${parsedKey.data} must be an object` }
  }

  if (
    parsedKey.data === "features" &&
    Object.values(value as Record<string, unknown>).some(
      (item) => typeof item !== "boolean"
    )
  ) {
    return { ok: false, error: "Feature flags must be booleans" }
  }

  await setSiteConfigValue(parsedKey.data as SiteConfigKey, value)
  refreshPortfolio("/console/site-config")
  return { ok: true }
}
