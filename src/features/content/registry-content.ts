import "server-only"

import { getDb } from "@/db"
import { registryOverride } from "@/db/schema/marketing"
import { getPathname } from "@/i18n/navigation"
import type { AppLocale } from "@/i18n/routing"
import { and, asc, eq } from "drizzle-orm"

import { getBlocks } from "@/features/blocks/data/blocks"
import { getComponentDocs } from "@/features/doc/data/documents"
import { getMediaItemsByIds } from "@/features/media/data/media"

import {
  dedupeOverrides,
  resolvePublicBlocks,
  resolvePublicComponentDocs,
  type PreviewLookup,
  type PublicBlock,
  type PublicComponentDoc,
  type RegistryOverrideLike,
} from "./registry-resolver"

export type RegistryOverride = typeof registryOverride.$inferSelect
export type { PublicBlock, PublicComponentDoc }

export async function getPublicCustomRegistryEntry(
  locale: AppLocale,
  kind: "block" | "component",
  name: string
) {
  try {
    const [row] = await getDb()
      .select()
      .from(registryOverride)
      .where(
        and(
          eq(registryOverride.locale, locale),
          eq(registryOverride.kind, kind),
          eq(registryOverride.name, name),
          eq(registryOverride.enabled, true)
        )
      )
      .limit(1)

    return row?.sourceCode.trim() ? row : null
  } catch {
    return null
  }
}

async function getOverrides(locale: AppLocale, kind: "block" | "component") {
  try {
    return await getDb()
      .select()
      .from(registryOverride)
      .where(
        and(
          eq(registryOverride.locale, locale),
          eq(registryOverride.kind, kind)
        )
      )
      .orderBy(asc(registryOverride.sortOrder))
  } catch {
    return []
  }
}

async function getPreviewUrls(
  overrides: RegistryOverride[]
): Promise<PreviewLookup> {
  const ids = overrides
    .map((override) => override.previewMediaId)
    .filter((id): id is string => Boolean(id))

  if (ids.length === 0) return new Map<string, { key: string }>()

  try {
    return await getMediaItemsByIds(ids)
  } catch {
    return new Map<string, { key: string }>()
  }
}

export async function getPublicBlocks(
  locale: AppLocale,
  category?: string
): Promise<PublicBlock[]> {
  const blocks = getBlocks()
  const overrides = await getOverrides(locale, "block")
  const map = dedupeOverrides(overrides)
  const previews = await getPreviewUrls([...map.values()])

  const resolved = resolvePublicBlocks(
    blocks,
    [...map.values()] as RegistryOverrideLike[],
    previews,
    {
      customHref: (kind, name) =>
        getPathname({
          locale,
          href: `/registry/${kind}/${name}`,
        }),
    }
  )

  return category
    ? resolved.filter((block) => block.categories?.includes(category))
    : resolved
}

export async function getPublicComponentDocs(
  locale: AppLocale
): Promise<PublicComponentDoc[]> {
  const docs = getComponentDocs(locale)
  const overrides = await getOverrides(locale, "component")
  const map = dedupeOverrides(overrides)
  const previews = await getPreviewUrls([...map.values()])

  return resolvePublicComponentDocs(
    docs,
    [...map.values()] as RegistryOverrideLike[],
    previews,
    {
      customHref: (kind, name) =>
        getPathname({
          locale,
          href: `/registry/${kind}/${name}`,
        }),
    }
  )
}
