"use server"

import { z } from "zod"

import {
  refreshPortfolio,
  type ActionResult,
} from "@/features/admin/lib/actions"
import { requireAdmin } from "@/features/admin/lib/session"
import { saveAIProviderSettings } from "@/features/site-config/ai-provider"

const inputSchema = z.object({
  apiKey: z.string().trim().max(500).optional(),
  endpoint: z.string().trim().url().max(500),
  model: z.string().trim().min(1).max(300),
})

export async function saveAIProviderSettingsAction(
  input: z.input<typeof inputSchema>
): Promise<ActionResult> {
  await requireAdmin()
  const parsed = inputSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: "Please fix the AI provider fields." }
  }

  await saveAIProviderSettings(parsed.data)
  refreshPortfolio("/console/ai-provider")
  return { ok: true }
}
