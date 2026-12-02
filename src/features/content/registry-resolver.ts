import type { Block } from "@/features/blocks/data/blocks"
import type { Doc } from "@/features/doc/types/document"

export type RegistryOverrideLike = {
  category: string
  description: string
  enabled: boolean
  href: string
  name: string
  previewMediaId: string | null
  sortOrder: number
  title: string
  updatedAt: Date | string
}

export type PublicBlock = Block & {
  hasDescriptionOverride?: boolean
  hasTitleOverride?: boolean
  overrideHref?: string
  overridePreviewUrl?: string
  sourceCategories?: string[]
}

export type PublicComponentDoc = Doc & {
  overrideHref?: string
  overridePreviewUrl?: string
}

export type PreviewLookup = ReadonlyMap<string, { key: string }>

export function dedupeOverrides<T extends RegistryOverrideLike>(
  overrides: T[]
): Map<string, T> {
  const map = new Map<string, T>()

  for (const override of overrides) {
    const current = map.get(override.name)
    if (
      !current ||
      new Date(override.updatedAt).getTime() >=
        new Date(current.updatedAt).getTime()
    ) {
      map.set(override.name, override)
    }
  }

  return map
}

function previewUrl(
  override: RegistryOverrideLike | undefined,
  previews: PreviewLookup
) {
  if (!override?.previewMediaId) return undefined
  const preview = previews.get(override.previewMediaId)
  return preview ? `/media/${preview.key}` : undefined
}

export function resolvePublicBlocks(
  blocks: Block[],
  overrides: RegistryOverrideLike[],
  previews: PreviewLookup = new Map()
): PublicBlock[] {
  const map = dedupeOverrides(overrides)
  const sourceOrder = new Map(blocks.map((block, index) => [block.name, index]))

  return blocks
    .filter((block) => map.get(block.name)?.enabled !== false)
    .map((block) => {
      const override = map.get(block.name)
      const url = previewUrl(override, previews)

      return {
        ...block,
        ...(override?.title
          ? { title: override.title, hasTitleOverride: true }
          : {}),
        ...(override?.description
          ? {
              description: override.description,
              hasDescriptionOverride: true,
            }
          : {}),
        ...(override?.category
          ? {
              categories: [override.category],
              sourceCategories: block.categories,
            }
          : {}),
        ...(override?.href ? { overrideHref: override.href } : {}),
        ...(url ? { overridePreviewUrl: url } : {}),
      }
    })
    .sort((a, b) => {
      const orderA = map.get(a.name)?.sortOrder ?? sourceOrder.get(a.name) ?? 0
      const orderB = map.get(b.name)?.sortOrder ?? sourceOrder.get(b.name) ?? 0

      return (
        orderA - orderB ||
        (sourceOrder.get(a.name) ?? 0) - (sourceOrder.get(b.name) ?? 0)
      )
    })
}

export function resolvePublicComponentDocs(
  docs: Doc[],
  overrides: RegistryOverrideLike[],
  previews: PreviewLookup = new Map()
): PublicComponentDoc[] {
  const map = dedupeOverrides(overrides)
  const sourceOrder = new Map(docs.map((doc, index) => [doc.slug, index]))

  return docs
    .filter((doc) => map.get(doc.slug)?.enabled !== false)
    .map((doc) => {
      const override = map.get(doc.slug)
      if (!override) return doc

      const url = previewUrl(override, previews)

      return {
        ...doc,
        ...(override.href ? { overrideHref: override.href } : {}),
        ...(url ? { overridePreviewUrl: url } : {}),
        metadata: {
          ...doc.metadata,
          title: override.title || doc.metadata.title,
          description: override.description || doc.metadata.description,
          category: override.category || doc.metadata.category,
        },
      }
    })
    .sort((a, b) => {
      const orderA = map.get(a.slug)?.sortOrder ?? sourceOrder.get(a.slug) ?? 0
      const orderB = map.get(b.slug)?.sortOrder ?? sourceOrder.get(b.slug) ?? 0

      return (
        orderA - orderB ||
        (sourceOrder.get(a.slug) ?? 0) - (sourceOrder.get(b.slug) ?? 0)
      )
    })
}
