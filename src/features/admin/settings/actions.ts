"use server"

import { z } from "zod"

import {
  refreshPortfolio,
  type ActionResult,
} from "@/features/admin/lib/actions"
import { requireAdmin } from "@/features/admin/lib/session"
import { updateSiteSettings } from "@/features/admin/lib/site-settings"
import {
  HOME_SECTIONS,
  type HomeSectionsSettings,
} from "@/features/portfolio/lib/home-sections"

const sectionIds = HOME_SECTIONS.map((section) => section.id) as [
  string,
  ...string[],
]
const homeSectionsSchema = z
  .record(z.string(), z.union([z.boolean(), z.array(z.enum(sectionIds))]))
  .superRefine((value, context) => {
    for (const [key, entry] of Object.entries(value)) {
      if (key === "order") {
        if (!Array.isArray(entry)) {
          context.addIssue({
            code: "custom",
            message: "order must be an array",
            path: [key],
          })
        }
        continue
      }

      if (typeof entry !== "boolean") {
        context.addIssue({
          code: "custom",
          message: "section visibility must be boolean",
          path: [key],
        })
      }
    }
  })

export async function saveHomeSectionsAction(
  homeSections: HomeSectionsSettings
): Promise<ActionResult> {
  await requireAdmin()
  const parsed = homeSectionsSchema.safeParse(homeSections)
  if (!parsed.success) return { ok: false, error: "Invalid sections" }

  await updateSiteSettings({
    homeSections: Object.fromEntries(
      Object.entries(parsed.data).filter(
        (entry): entry is [string, boolean | string[]] => entry[1] !== undefined
      )
    ),
  })

  refreshPortfolio("/console/settings")
  return { ok: true }
}
