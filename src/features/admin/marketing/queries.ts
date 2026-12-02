import "server-only"

import { getDb } from "@/db"
import {
  craftItem,
  registryOverride,
  sponsor,
  testimonial,
  timelineMilestone,
} from "@/db/schema/marketing"
import type { AppLocale } from "@/i18n/routing"
import { asc } from "drizzle-orm"

import { getBlocks } from "@/features/blocks/data/blocks"
import { getComponentDocs } from "@/features/doc/data/documents"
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

export type RegistryCatalogAdminRow = {
  category: string
  description: string
  enabled: boolean
  href: string
  id: string | null
  kind: "block" | "component"
  locale: AppLocale
  name: string
  preview: MediaItem | null
  previewMediaId: string | null
  sortOrder: number
  sourceCode: string
  sourceCategory: string
  sourceDescription: string
  sourceTitle: string
  title: string
}

export async function getMarketingForAdmin(): Promise<{
  testimonials: TestimonialAdminRow[]
  timeline: TimelineAdminRow[]
  sponsors: SponsorAdminRow[]
  crafts: CraftAdminRow[]
  registry: RegistryOverrideAdminRow[]
  registryCatalog: RegistryCatalogAdminRow[]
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

  const overrideMap = new Map(
    registry.map((row) => [`${row.kind}:${row.name}:${row.locale}`, row])
  )
  const sourceRows = (["zh", "en"] as const).flatMap((locale) => [
    ...getBlocks().map((block) => ({
      category: block.categories?.[0] ?? "",
      description: block.description ?? "",
      kind: "block" as const,
      locale,
      name: block.name,
      title: block.title ?? block.name,
    })),
    ...getComponentDocs(locale).map((doc) => ({
      category: doc.metadata.category ?? "",
      description: doc.metadata.description ?? "",
      kind: "component" as const,
      locale,
      name: doc.slug,
      title: doc.metadata.title,
    })),
  ])
  const registryCatalog = sourceRows.map((source, index) => {
    const override = overrideMap.get(
      `${source.kind}:${source.name}:${source.locale}`
    )
    const preview = override?.previewMediaId
      ? (media.get(override.previewMediaId) ?? null)
      : null

    return {
      ...source,
      category: override?.category || source.category,
      description: override?.description || source.description,
      enabled: override?.enabled ?? true,
      href: override?.href ?? "",
      id: override?.id ?? null,
      preview,
      previewMediaId: override?.previewMediaId ?? null,
      sortOrder: override?.sortOrder ?? index,
      sourceCode: override?.sourceCode ?? "",
      sourceCategory: source.category,
      sourceDescription: source.description,
      sourceTitle: source.title,
      title: override?.title || source.title,
    } satisfies RegistryCatalogAdminRow
  })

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
    registryCatalog,
  }
}
