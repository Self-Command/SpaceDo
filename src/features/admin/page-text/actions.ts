"use server"

import { getDb, schema } from "@/db"
import { isLocale } from "@/i18n/config"
import { and, eq } from "drizzle-orm"
import { z } from "zod"

import {
  refreshPortfolio,
  type ActionResult,
} from "@/features/admin/lib/actions"
import { requireAdmin } from "@/features/admin/lib/session"
import { updateSiteSettings } from "@/features/admin/lib/site-settings"
import {
  getDefaultTemplate,
  getSeoPage,
  ON_PAGE_FIELDS,
  PAGE_TEXT_FIELDS,
  type SeoPageId,
} from "@/features/page-text/lib/pages"
import {
  SITE_SEO_FIELDS,
  SITE_SEO_VARIABLES,
  type SiteSeoKey,
} from "@/features/page-text/lib/site"
import { findUnknownVariables } from "@/features/page-text/lib/template"

const entrySchema = z.object({
  locale: z.string().refine(isLocale),
  title: z.string().trim().max(200),
  description: z.string().trim().max(500),
  tagline: z.string().trim().max(100).default(""),
  heading: z.string().trim().max(200).default(""),
  intro: z.string().trim().max(500).default(""),
})

const inputSchema = z.object({
  page: z.string(),
  entries: z.array(entrySchema).min(1),
})

export type SaveSeoPageInput = z.input<typeof inputSchema>

export async function saveSeoPageAction(
  input: SaveSeoPageInput
): Promise<ActionResult> {
  await requireAdmin()
  const parsed = inputSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: "Invalid input" }

  const page = getSeoPage(parsed.data.page)
  if (!page) return { ok: false, error: "Unknown page" }

  const fieldErrors: Record<string, string> = {}
  for (const entry of parsed.data.entries) {
    if (!page.locales.includes(entry.locale)) {
      return { ok: false, error: "Unknown locale" }
    }
    const fields = page.onPage
      ? PAGE_TEXT_FIELDS
      : PAGE_TEXT_FIELDS.filter(
          (field) => !(ON_PAGE_FIELDS as readonly string[]).includes(field)
        )
    for (const field of fields) {
      const unknown = findUnknownVariables(entry[field], page.variables)
      if (unknown.length > 0) {
        fieldErrors[`${entry.locale}.${field}`] = unknown.join(", ")
      }
    }
  }
  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, error: "Unknown variables", fieldErrors }
  }

  const db = getDb()
  await db.transaction(async (tx) => {
    for (const entry of parsed.data.entries) {
      const fallback = getDefaultTemplate(page.id as SeoPageId, entry.locale)
      const key = and(
        eq(schema.seoPage.page, page.id),
        eq(schema.seoPage.locale, entry.locale)
      )
      const values = Object.fromEntries(
        PAGE_TEXT_FIELDS.map((field) => [
          field,
          !page.onPage && (ON_PAGE_FIELDS as readonly string[]).includes(field)
            ? ""
            : entry[field],
        ])
      ) as Record<(typeof PAGE_TEXT_FIELDS)[number], string>
      const isDefault = PAGE_TEXT_FIELDS.every(
        (field) => (values[field] || fallback[field]) === fallback[field]
      )
      if (isDefault) {
        await tx.delete(schema.seoPage).where(key)
        continue
      }
      await tx
        .insert(schema.seoPage)
        .values({ page: page.id, locale: entry.locale, ...values })
        .onConflictDoUpdate({
          target: [schema.seoPage.page, schema.seoPage.locale],
          set: values,
        })
    }
  })

  refreshPortfolio("/console/page-text")
  return { ok: true }
}

const siteSeoSchema = z.partialRecord(
  z.enum(SITE_SEO_FIELDS.map((field) => field.key)),
  z.string().trim().max(2000)
)

export async function saveSiteSeoAction(
  values: Partial<Record<SiteSeoKey, string>>
): Promise<ActionResult> {
  await requireAdmin()
  const parsed = siteSeoSchema.safeParse(values)
  if (!parsed.success) return { ok: false, error: "Invalid input" }

  const fieldErrors: Record<string, string> = {}
  const [row] = await getDb()
    .select({ siteSeo: schema.siteSettings.siteSeo })
    .from(schema.siteSettings)
    .limit(1)
  const stored: Partial<Record<SiteSeoKey, string>> = { ...row?.siteSeo }
  for (const field of SITE_SEO_FIELDS) {
    const value = parsed.data[field.key]
    if (value === undefined) continue
    const unknown = findUnknownVariables(value, SITE_SEO_VARIABLES)
    if (unknown.length > 0) fieldErrors[field.key] = unknown.join(", ")
    stored[field.key] = value
  }
  if (Object.keys(fieldErrors).length > 0) {
    return { ok: false, error: "Unknown variables", fieldErrors }
  }

  await updateSiteSettings({ siteSeo: stored })

  refreshPortfolio("/console/page-text")
  return { ok: true }
}
