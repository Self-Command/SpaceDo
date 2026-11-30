import type { MetadataRoute } from "next"

import { FEATURES } from "@/config/features"
import { blockCategories } from "@/config/registry"
import { SITE_INFO } from "@/config/site"
import { getAllBlockStaticParams } from "@/lib/blocks"
import { getBlogPosts, getComponentDocs } from "@/features/doc/data/documents"

export const revalidate = false
export const dynamic = "force-static"

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = FEATURES.blog
    ? getBlogPosts().map((post) => ({
        url: `${SITE_INFO.url}/blog/${post.slug}`,
        lastModified: new Date(post.metadata.updatedAt).toISOString(),
      }))
    : []

  const components = FEATURES.components
    ? getComponentDocs().map((post) => ({
        url: `${SITE_INFO.url}/components/${post.slug}`,
        lastModified: new Date(post.metadata.updatedAt).toISOString(),
      }))
    : []

  const blockCategoryPages = FEATURES.blocks
    ? blockCategories.map((category) => ({
        url: `${SITE_INFO.url}/blocks/${category.name}`,
        lastModified: new Date().toISOString(),
      }))
    : []

  const blocks = FEATURES.blocks
    ? (await getAllBlockStaticParams()).map(({ category, name }) => ({
        url: `${SITE_INFO.url}/blocks/${category}/${name}`,
        lastModified: new Date().toISOString(),
      }))
    : []

  const routes = [
    "",
    ...(FEATURES.blog ? ["/blog"] : []),
    ...(FEATURES.components ? ["/components", "/components/showcase"] : []),
    ...(FEATURES.blocks ? ["/blocks"] : []),
    ...(FEATURES.craft ? ["/craft"] : []),
    ...(FEATURES.bookmarks ? ["/bookmarks"] : []),
    ...(FEATURES.insights ? ["/insights"] : []),
    ...(FEATURES.sponsors ? ["/sponsors"] : []),
    ...(FEATURES.testimonials ? ["/testimonials"] : []),
    ...(FEATURES.timeline ? ["/timeline"] : []),
  ].map((route) => ({
    url: `${SITE_INFO.url}${route}`,
    lastModified: new Date().toISOString(),
  }))

  return [...routes, ...posts, ...components, ...blockCategoryPages, ...blocks]
}
