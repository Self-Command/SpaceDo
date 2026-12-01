import fs from "fs"
import path from "path"
import type { AppLocale } from "@/i18n/routing"
import matter from "gray-matter"

import type { Doc, DocMetadata } from "@/features/doc/types/document"

const CONTENT_ROOT = path.join(process.cwd(), "src/features/doc/content")
const SUPPORTED_LOCALES = new Set<AppLocale>(["zh", "en"])

function assertLocale(locale: AppLocale) {
  if (!SUPPORTED_LOCALES.has(locale)) {
    throw new Error(`Unsupported doc locale: ${locale}`)
  }
}

function parseFrontmatter(fileContent: string) {
  const file = matter(fileContent)

  return {
    metadata: file.data as DocMetadata,
    content: file.content,
  }
}

function getMDXFiles(dir: string) {
  return fs.readdirSync(dir).filter((file) => path.extname(file) === ".mdx")
}

function readMDXFile(filePath: string) {
  const rawContent = fs.readFileSync(filePath, "utf-8")
  return parseFrontmatter(rawContent)
}

/**
 * Reads MDX docs from `dir`, grouping them by their immediate subfolder.
 * The subfolder name is the doc's category (e.g. `content/components/*.mdx`
 * yields docs with `category: "components"`), so category is derived from the
 * file location rather than declared in frontmatter. Files placed directly in
 * `dir` (e.g. shared `props.ts`) are ignored — only category folders are read.
 */
function getMDXData(locale: AppLocale) {
  const dir = path.join(CONTENT_ROOT, locale)
  const categoryDirs = fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())

  return categoryDirs.flatMap((categoryDir) => {
    const category = categoryDir.name
    const categoryPath = path.join(dir, category)

    return getMDXFiles(categoryPath).map<Doc>((file) => {
      const { metadata, content } = readMDXFile(path.join(categoryPath, file))

      const slug = path.basename(file, path.extname(file))

      return {
        metadata: { ...metadata, category },
        slug,
        content,
      }
    })
  })
}

const docsCache = new Map<AppLocale, Doc[]>()

export function getAllDocs(locale: AppLocale) {
  assertLocale(locale)

  const cached = docsCache.get(locale)
  if (cached) return cached

  const docs = getMDXData(locale).sort((a, b) => {
    if (a.metadata.pinned && !b.metadata.pinned) return -1
    if (!a.metadata.pinned && b.metadata.pinned) return 1

    return (
      new Date(b.metadata.createdAt).getTime() -
      new Date(a.metadata.createdAt).getTime()
    )
  })

  docsCache.set(locale, docs)
  return docs
}

export function getDocBySlug(slug: string, locale: AppLocale) {
  return getAllDocs(locale).find((doc) => doc.slug === slug)
}

export function getDocsByCategory(category: string, locale: AppLocale) {
  return getAllDocs(locale).filter((doc) => doc.metadata?.category === category)
}

/** Categories derived from the doc's content subfolder. */
export const BLOG_CATEGORY = "blog"
export const COMPONENTS_CATEGORY = "components"

/** Blog posts — docs under the `blog/` content folder. */
export function getBlogPosts(locale: AppLocale) {
  return getDocsByCategory(BLOG_CATEGORY, locale)
}

/** Component docs — docs under the `components/` content folder. */
export function getComponentDocs(locale: AppLocale) {
  return getDocsByCategory(COMPONENTS_CATEGORY, locale)
}

export function findNeighbour(docs: Doc[], slug: string) {
  const len = docs.length

  for (let i = 0; i < len; ++i) {
    if (docs[i].slug === slug) {
      return {
        previous: i > 0 ? docs[i - 1] : null,
        next: i < len - 1 ? docs[i + 1] : null,
      }
    }
  }

  return { previous: null, next: null }
}
