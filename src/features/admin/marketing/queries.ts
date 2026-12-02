import "server-only"

import { getDb } from "@/db"
import {
  craftItem,
  registryOverride,
  sponsor,
  testimonial,
  timelineMilestone,
} from "@/db/schema/marketing"
import { asc } from "drizzle-orm"

import { getMediaItemsByIds } from "@/features/media/data/media"
import type { MediaItem } from "@/features/media/types"

export type TestimonialAdminRow = typeof testimonial.$inferSelect & {
  avatar: MediaItem | null
}

export type TimelineAdminRow = typeof timelineMilestone.$inferSelect & {
  image: MediaItem | null
}

export type SponsorAdminRow = typeof sponsor.$inferSelect & {
  logo: MediaItem | null
}

export type CraftAdminRow = typeof craftItem.$inferSelect

export type RegistryOverrideAdminRow = typeof registryOverride.$inferSelect & {
  preview: MediaItem | null
}

export async function getMarketingForAdmin(): Promise<{
  testimonials: TestimonialAdminRow[]
  timeline: TimelineAdminRow[]
  sponsors: SponsorAdminRow[]
  crafts: CraftAdminRow[]
  registry: RegistryOverrideAdminRow[]
}> {
  const db = getDb()
  const [testimonials, timeline, sponsors, crafts, registry] =
    await Promise.all([
      db.select().from(testimonial).orderBy(asc(testimonial.sortOrder)),
      db
        .select()
        .from(timelineMilestone)
        .orderBy(asc(timelineMilestone.sortOrder)),
      db.select().from(sponsor).orderBy(asc(sponsor.sortOrder)),
      db.select().from(craftItem).orderBy(asc(craftItem.sortOrder)),
      db
        .select()
        .from(registryOverride)
        .orderBy(asc(registryOverride.sortOrder)),
    ])

  const media = await getMediaItemsByIds([
    ...testimonials.map((row) => row.avatarMediaId),
    ...timeline.map((row) => row.imageMediaId),
    ...sponsors.map((row) => row.logoMediaId),
    ...registry.map((row) => row.previewMediaId),
  ])

  return {
    testimonials: testimonials.map((row) => ({
      ...row,
      avatar: row.avatarMediaId ? (media.get(row.avatarMediaId) ?? null) : null,
    })),
    timeline: timeline.map((row) => ({
      ...row,
      image: row.imageMediaId ? (media.get(row.imageMediaId) ?? null) : null,
    })),
    sponsors: sponsors.map((row) => ({
      ...row,
      logo: row.logoMediaId ? (media.get(row.logoMediaId) ?? null) : null,
    })),
    crafts,
    registry: registry.map((row) => ({
      ...row,
      preview: row.previewMediaId
        ? (media.get(row.previewMediaId) ?? null)
        : null,
    })),
  }
}
