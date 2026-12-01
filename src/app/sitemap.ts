import type { MetadataRoute } from "next"
import { getLanguageAlternates, localizedPath } from "@/i18n/metadata"

import { FEATURES } from "@/config/features"
import { blockCategories } from "@/config/registry"
import { SITE_INFO } from "@/config/site"
import { getAllBlockStaticParams } from "@/lib/blocks"
import { getPublicBlogPosts } from "@/features/content/public-content"
import { getComponentDocs } from "@/features/doc/data/documents"

export const revalidate = 300
export const dynamic = "force-dynamic"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date().toISOString()
  const locales = ["zh", "en"] as const

  const posts = FEATURES.blog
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

  const components = FEATURES.components
    ? mergeLocalizedDocs(
        locales.flatMap((locale) =>
          getComponentDocs(locale).map((post) => ({
            slug: post.slug,
            lastModified: post.metadata.updatedAt,
          }))
        ),
        "/components"
      )
    : []

  const blockCategoryPages = FEATURES.blocks
    ? blockCategories.map((category) => ({
        path: `/blocks/${category.name}`,
        lastModified: now,
      }))
    : []

  const blocks = FEATURES.blocks
    ? (await getAllBlockStaticParams()).map(({ category, name }) => ({
        path: `/blocks/${category}/${name}`,
        lastModified: now,
      }))
    : []

  const routes = [
    "",
    ...(FEATURES.blog ? ["/blog"] : []),
    ...(FEATURES.components ? ["/components", "/components/showcase"] : []),
    ...(FEATURES.blocks ? ["/blocks"] : []),
    ...(FEATURES.craft ? ["/craft"] : []),
    ...(FEATURES.wakatime ? ["/stats"] : []),
    ...(FEATURES.resume ? ["/resume"] : []),
    ...(FEATURES.chat ? ["/chat"] : []),
    ...(FEATURES.bookmarks ? ["/bookmarks"] : []),
    ...(FEATURES.insights ? ["/insights"] : []),
    ...(FEATURES.sponsors ? ["/sponsors"] : []),
    ...(FEATURES.testimonials ? ["/testimonials"] : []),
    ...(FEATURES.timeline ? ["/timeline"] : []),
  ].map((route) => ({
    path: route,
    lastModified: now,
  }))

  const paths = [
    ...routes,
    ...posts,
    ...components,
    ...blockCategoryPages,
    ...blocks,
  ]

  return paths.flatMap(({ path, lastModified }) => {
    const languages = getLanguageAlternates(path || "/")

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
