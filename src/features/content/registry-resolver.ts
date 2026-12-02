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
  sourceCode?: string
  title: string
  updatedAt: Date | string
}

export type PublicBlock = Block & {
  hasDescriptionOverride?: boolean
  hasTitleOverride?: boolean
  isCustom?: boolean
  overrideHref?: string
  overridePreviewUrl?: string
  sourceCategories?: string[]
}

export type PublicComponentDoc = Doc & {
  isCustom?: boolean
  overrideHref?: string
  overridePreviewUrl?: string
}

export type PreviewLookup = ReadonlyMap<string, { key: string }>

export type RegistryResolveOptions = {
  customHref?: (kind: "block" | "component", name: string) => string
}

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
  previews: PreviewLookup = new Map(),
  options: RegistryResolveOptions = {}
): PublicBlock[] {
  const map = dedupeOverrides(overrides)
  const sourceOrder = new Map(blocks.map((block, index) => [block.name, index]))
  const sourceNames = new Set(blocks.map((block) => block.name))

  const resolved = blocks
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
  const custom = [...map.values()]
    .filter(
      (override) =>
        override.enabled &&
        !sourceNames.has(override.name) &&
        Boolean(
          override.href ||
          (override.sourceCode?.trim() &&
            options.customHref?.("block", override.name))
        )
    )
    .map((override) => {
      const url = previewUrl(override, previews)
      const href =
        override.href ||
        options.customHref?.("block", override.name) ||
        undefined

      return {
        categories: [override.category || "custom"],
        description: override.description,
        name: override.name,
        title: override.title || override.name,
        type: "registry:block",
        hasDescriptionOverride: Boolean(override.description),
        hasTitleOverride: Boolean(override.title),
        isCustom: true,
        ...(href ? { overrideHref: href } : {}),
        ...(url ? { overridePreviewUrl: url } : {}),
      } as unknown as PublicBlock
    })

  return [...resolved, ...custom].sort((a, b) => {
    const orderA = map.get(a.name)?.sortOrder ?? sourceOrder.get(a.name) ?? 0
    const orderB = map.get(b.name)?.sortOrder ?? sourceOrder.get(b.name) ?? 0

    return (
      orderA - orderB ||
      (sourceOrder.get(a.name) ?? 0) - (sourceOrder.get(b.name) ?? 0) ||
      a.name.localeCompare(b.name)
    )
  })
}

export function resolvePublicComponentDocs(
  docs: Doc[],
  overrides: RegistryOverrideLike[],
  previews: PreviewLookup = new Map(),
  options: RegistryResolveOptions = {}
): PublicComponentDoc[] {
  const map = dedupeOverrides(overrides)
  const sourceOrder = new Map(docs.map((doc, index) => [doc.slug, index]))
  const sourceNames = new Set(docs.map((doc) => doc.slug))

  const resolved = docs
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
  const custom = [...map.values()]
    .filter(
      (override) =>
        override.enabled &&
        !sourceNames.has(override.name) &&
        Boolean(
          override.href ||
          (override.sourceCode?.trim() &&
            options.customHref?.("component", override.name))
        )
    )
    .map((override) => {
      const url = previewUrl(override, previews)
      const href =
        override.href ||
        options.customHref?.("component", override.name) ||
        undefined
      const updatedAt = new Date(override.updatedAt).toISOString()

      return {
        content: "",
        metadata: {
          category: override.category || "components",
          createdAt: updatedAt,
          description: override.description,
          title: override.title || override.name,
          updatedAt,
        },
        slug: override.name,
        isCustom: true,
        ...(href ? { overrideHref: href } : {}),
        ...(url ? { overridePreviewUrl: url } : {}),
      } as unknown as PublicComponentDoc
    })

  return [...resolved, ...custom].sort((a, b) => {
    const orderA = map.get(a.slug)?.sortOrder ?? sourceOrder.get(a.slug) ?? 0
    const orderB = map.get(b.slug)?.sortOrder ?? sourceOrder.get(b.slug) ?? 0

    return (
      orderA - orderB ||
      (sourceOrder.get(a.slug) ?? 0) - (sourceOrder.get(b.slug) ?? 0) ||
      a.slug.localeCompare(b.slug)
    )
  })
}
