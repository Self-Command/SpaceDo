import "server-only"

import { getDb } from "@/db"
import {
  craftItem,
  registryOverride,
  sponsor,
  testimonial,
  timelineMilestone,
} from "@/db/schema/marketing"
import { siteSettings } from "@/db/schema/portfolio"
import type { AppLocale } from "@/i18n/routing"
import { and, asc, eq } from "drizzle-orm"

import { hasDatabaseUrl } from "@/lib/env"
import { getMediaItemsByIds } from "@/features/media/data/media"

export type PublicMarketingContent = {
  testimonials: (typeof testimonial.$inferSelect & { avatarUrl: string })[]
  timeline: (typeof timelineMilestone.$inferSelect & { imageUrl: string })[]
  sponsors: (typeof sponsor.$inferSelect & { logoUrl: string })[]
  crafts: (typeof craftItem.$inferSelect)[]
  registry: (typeof registryOverride.$inferSelect & { previewUrl: string })[]
}

export async function getPublicMarketingContent(
  locale: AppLocale
): Promise<PublicMarketingContent | null> {
  if (!hasDatabaseUrl()) return null

  try {
    const db = getDb()
    const [settings] = await db
      .select({ seededAt: siteSettings.contentSeededAt })
      .from(siteSettings)
      .limit(1)
    if (!settings?.seededAt) return null

    const [
      testimonialRows,
      timelineRows,
      sponsorRows,
      craftRows,
      registryRows,
    ] = await Promise.all([
      db
        .select()
        .from(testimonial)
        .where(
          and(eq(testimonial.locale, locale), eq(testimonial.enabled, true))
        )
        .orderBy(asc(testimonial.sortOrder)),
      db
        .select()
        .from(timelineMilestone)
        .where(
          and(
            eq(timelineMilestone.locale, locale),
            eq(timelineMilestone.enabled, true)
          )
        )
        .orderBy(asc(timelineMilestone.sortOrder)),
      db
        .select()
        .from(sponsor)
        .where(eq(sponsor.enabled, true))
        .orderBy(asc(sponsor.sortOrder)),
      db
        .select()
        .from(craftItem)
        .where(and(eq(craftItem.locale, locale), eq(craftItem.enabled, true)))
        .orderBy(asc(craftItem.sortOrder)),
      db
        .select()
        .from(registryOverride)
        .where(
          and(
            eq(registryOverride.locale, locale),
            eq(registryOverride.enabled, true)
          )
        )
        .orderBy(asc(registryOverride.sortOrder)),
    ])

    const media = await getMediaItemsByIds([
      ...testimonialRows.map((row) => row.avatarMediaId),
      ...timelineRows.map((row) => row.imageMediaId),
      ...sponsorRows.map((row) => row.logoMediaId),
      ...registryRows.map((row) => row.previewMediaId),
    ])

    const mediaUrl = (mediaId: string | null) => {
      const key = mediaId ? media.get(mediaId)?.key : null
      return key ? `/media/${key}` : ""
    }

    return {
      testimonials: testimonialRows.map((row) => ({
        ...row,
        avatarUrl: mediaUrl(row.avatarMediaId),
      })),
      timeline: timelineRows.map((row) => ({
        ...row,
        imageUrl: mediaUrl(row.imageMediaId),
      })),
      sponsors: sponsorRows.map((row) => ({
        ...row,
        logoUrl: mediaUrl(row.logoMediaId),
      })),
      crafts: craftRows,
      registry: registryRows.map((row) => ({
        ...row,
        previewUrl: mediaUrl(row.previewMediaId),
      })),
    }
  } catch {
    return null
  }
}
