import type { MetadataRoute } from "next"
import { getLanguageAlternates, localizedPath } from "@/i18n/metadata"
import { stripLocalePrefix } from "@/i18n/path"

import { blockCategories } from "@/config/registry"
import { SITE_INFO } from "@/config/site"
import { getPublicBlogPosts } from "@/features/content/public-content"
import {
  getPublicBlocks,
  getPublicComponentDocs,
} from "@/features/content/registry-content"
import { getPublicFeatureFlags } from "@/features/content/site-config-content"

export const revalidate = 300
export const dynamic = "force-dynamic"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date().toISOString()
  const locales = ["zh", "en"] as const
  const features = await getPublicFeatureFlags()

  const posts = features.blog
    ? mergeLocalizedDocs(
        (
          await Promise.all(
            locales.map(async (locale) =>
              (await getPublicBlogPosts(locale)).map((post) => ({
                slug: post.slug,
                lastModified: post.metadata.updatedAt,
              }))
            )
          )
        ).flat(),
        "/blog"
      )
    : []

  const components = features.components
    ? mergeLocalizedDocs(
        (
          await Promise.all(
            locales.map(async (locale) =>
              (await getPublicComponentDocs(locale))
                .filter((post) => !post.isCustom)
                .map((post) => ({
                  slug: post.slug,
                  lastModified: post.metadata.updatedAt,
                }))
            )
          )
        ).flat(),
        "/components"
      )
    : []

  const customComponentPages = features.components
    ? [
        ...new Map(
          (
            await Promise.all(
              locales.map(async (locale) =>
                (await getPublicComponentDocs(locale)).filter(
                  (post) =>
                    post.isCustom &&
                    post.overrideHref?.startsWith("/") &&
                    !post.overrideHref.startsWith("//")
                )
              )
            )
          )
            .flat()
            .map((post) => {
              const path = stripLocalePrefix(post.overrideHref!).pathname
              return [
                path,
                {
                  path,
                  lastModified: post.metadata.updatedAt,
                },
              ]
            })
        ).values(),
      ]
    : []

  const blockCategoryPages = features.blocks
    ? blockCategories.map((category) => ({
        path: `/blocks/${category.name}`,
        lastModified: now,
      }))
    : []

  const blocks = features.blocks
    ? [
        ...new Map(
          (
            await Promise.all(
              locales.map(async (locale) => getPublicBlocks(locale))
            )
          )
            .flat()
            .flatMap((block) => {
              if (block.isCustom) {
                if (
                  !block.overrideHref?.startsWith("/") ||
                  block.overrideHref.startsWith("//")
                ) {
                  return []
                }

                const path = stripLocalePrefix(block.overrideHref).pathname
                return [[path, { path, lastModified: now }] as const]
              }

              const path = `/blocks/${block.categories?.[0] ?? "marketing"}/${block.name}`
              return [[path, { path, lastModified: now }] as const]
            })
        ).values(),
      ]
    : []

  const routes = [
    "",
    ...(features.blog ? ["/blog"] : []),
    ...(features.components ? ["/components", "/components/showcase"] : []),
    ...(features.blocks ? ["/blocks"] : []),
    ...(features.craft ? ["/craft"] : []),
    ...(features.wakatime ? ["/stats"] : []),
    ...(features.resume ? ["/resume"] : []),
    ...(features.chat ? ["/chat"] : []),
    ...(features.bookmarks ? ["/bookmarks"] : []),
    ...(features.insights ? ["/insights"] : []),
    ...(features.sponsors ? ["/sponsors"] : []),
    ...(features.testimonials ? ["/testimonials"] : []),
    ...(features.timeline ? ["/timeline"] : []),
  ].map((route) => ({
    path: route,
    lastModified: now,
  }))

  const paths = [
    ...routes,
    ...posts,
    ...components,
    ...customComponentPages,
    ...blockCategoryPages,
    ...blocks,
  ]

  return paths.flatMap(({ path, lastModified }) => {
    const languages = Object.fromEntries(
      Object.entries(getLanguageAlternates(path || "/")).map(
        ([locale, href]) => [locale, `${SITE_INFO.url}${href}`]
      )
    )

    return locales.map((locale) => ({
      url: `${SITE_INFO.url}${localizedPath(locale, path || "/")}`,
      lastModified,
      alternates: { languages },
    }))
  })
}

function mergeLocalizedDocs(
  docs: { slug: string; lastModified: string }[],
  basePath: string
) {
  const merged = new Map<string, string>()

  for (const doc of docs) {
    const current = merged.get(doc.slug)
    if (!current || new Date(doc.lastModified) > new Date(current)) {
      merged.set(doc.slug, doc.lastModified)
    }
  }

  return [...merged].map(([slug, lastModified]) => ({
    path: `${basePath}/${slug}`,
    lastModified: new Date(lastModified).toISOString(),
  }))
}
