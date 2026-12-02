import "server-only"

import { getDb } from "@/db"
import { registryOverride } from "@/db/schema/marketing"
import type { AppLocale } from "@/i18n/routing"
import { and, asc, eq } from "drizzle-orm"

import type { Block } from "@/features/blocks/data/blocks"
import { getBlocks } from "@/features/blocks/data/blocks"
import { getComponentDocs } from "@/features/doc/data/documents"
import type { Doc } from "@/features/doc/types/document"

export type RegistryOverride = typeof registryOverride.$inferSelect

async function getOverrides(locale: AppLocale, kind: "block" | "component") {
  try {
    return await getDb()
      .select()
      .from(registryOverride)
      .where(
        and(
          eq(registryOverride.locale, locale),
          eq(registryOverride.kind, kind),
          eq(registryOverride.enabled, true)
        )
      )
      .orderBy(asc(registryOverride.sortOrder))
  } catch {
    return []
  }
}

function applyBlockOverride(block: Block, override?: RegistryOverride): Block {
  if (!override) return block

  return {
    ...block,
    title: override.title || block.title,
    description: override.description || block.description,
    categories: override.category ? [override.category] : block.categories,
  }
}

export async function getPublicBlocks(
  locale: AppLocale,
  category?: string
): Promise<Block[]> {
  const blocks = getBlocks(category)
  const overrides = await getOverrides(locale, "block")
  const map = new Map(overrides.map((override) => [override.name, override]))

  return blocks
    .filter((block) => map.get(block.name)?.enabled !== false)
    .map((block) => applyBlockOverride(block, map.get(block.name)))
}

export async function getPublicComponentDocs(
  locale: AppLocale
): Promise<Doc[]> {
  const docs = getComponentDocs(locale)
  const overrides = await getOverrides(locale, "component")
  const map = new Map(overrides.map((override) => [override.name, override]))

  return docs
    .filter((doc) => map.get(doc.slug)?.enabled !== false)
    .map((doc) => {
      const override = map.get(doc.slug)
      if (!override) return doc

      return {
        ...doc,
        metadata: {
          ...doc.metadata,
          title: override.title || doc.metadata.title,
          description: override.description || doc.metadata.description,
          category: override.category || doc.metadata.category,
        },
      }
    })
}
