import type { Locale } from "@/i18n/config"

import type { SeoPageId, SeoVariable } from "./pages"

/** Placeholders usable in the site-wide texts. */
export const SITE_SEO_VARIABLES = [
  "name",
  "jobTitle",
] as const satisfies readonly SeoVariable[]

export const SITE_SEO_GROUPS = [
  {
    id: "app",
    label: "Installed app",
    description: "The web app manifest, used when the site is installed.",
  },
  {
    id: "llms",
    label: "llms.txt",
    description: "The summary AI tools read first at /llms.txt.",
  },
  {
    id: "markdown",
    label: "Markdown pages",
    description: "Introductions of /blog.md and /bookmarks.md.",
  },
] as const

type SiteSeoField = {
  key: string
  group: (typeof SITE_SEO_GROUPS)[number]["id"]
  label: string
  description: string
  default: string
  /** Locale-specific defaults; `default` remains the English fallback. */
  defaults?: Partial<Record<Locale, string>>
  /** The English description of this page is used when the result is empty. */
  fallback: SeoPageId
  limit: number
  multiline: boolean
  keepParagraphs: boolean
}

function line(
  key: string,
  label: string,
  defaultText: string,
  defaults?: Partial<Record<Locale, string>>
): SiteSeoField {
  return {
    key,
    group: "llms",
    label,
    description: `Next to the ${label} link.`,
    default: defaultText,
    defaults,
    fallback: "home",
    limit: 160,
    multiline: false,
    keepParagraphs: false,
  }
}

/**
 * Site-wide texts edited in the admin Page text section. An empty field uses
 * `default`; when that renders empty too, the description of `fallback`.
 */
export const SITE_SEO_FIELDS = [
  {
    key: "manifestName",
    group: "app",
    label: "App name",
    description: "Shown when the site is installed on a phone or desktop.",
    default: "{name}",
    fallback: "home",
    limit: 45,
    multiline: false,
    keepParagraphs: false,
  },
  {
    key: "manifestShortName",
    group: "app",
    label: "Short app name",
    description: "Shown under the home screen icon.",
    default: "{name}",
    fallback: "home",
    limit: 12,
    multiline: false,
    keepParagraphs: false,
  },
  {
    key: "manifestDescription",
    group: "app",
    label: "App description",
    description: "Shown in install prompts and app stores.",
    default: "",
    fallback: "home",
    limit: 300,
    multiline: true,
    keepParagraphs: false,
  },
  {
    key: "llmsIntro",
    group: "llms",
    label: "Introduction",
    description: "A few sentences about who you are and what you do.",
    default: "",
    fallback: "home",
    limit: 1000,
    multiline: true,
    keepParagraphs: true,
  },
  line(
    "llmsAbout",
    "About",
    "A quick intro to me, my tech stack, and how to connect.",
    { zh: "关于我、技术栈和联系方式的一句话简介。" }
  ),
  line(
    "llmsExperience",
    "Experience",
    "Highlights from my career and key roles I've taken on.",
    { zh: "职业经历与重要角色的亮点。" }
  ),
  line("llmsEducation", "Education", "Where I studied and what I focused on.", {
    zh: "教育背景与学习方向。",
  }),
  line("llmsProjects", "Projects", "Selected projects.", {
    zh: "精选项目。",
  }),
  line(
    "llmsBlog",
    "Blog",
    "Every blog post, newest first, with publish dates.",
    { zh: "全部博客文章，按发布时间从新到旧。" }
  ),
  line(
    "llmsBookmarks",
    "Bookmarks",
    "Articles, courses, books, references, and tools I recommend.",
    { zh: "我推荐的文章、课程、书籍、参考资料与工具。" }
  ),
  {
    key: "blogMdIntro",
    group: "markdown",
    label: "blog.md introduction",
    description: "Empty: uses the English blog description.",
    default: "",
    fallback: "blog",
    limit: 300,
    multiline: true,
    keepParagraphs: false,
  },
  {
    key: "bookmarksMdIntro",
    group: "markdown",
    label: "bookmarks.md introduction",
    description: "Empty: uses the bookmarks description.",
    default: "",
    fallback: "bookmarks",
    limit: 300,
    multiline: true,
    keepParagraphs: false,
  },
] as const satisfies readonly SiteSeoField[]

export type SiteSeoKey = (typeof SITE_SEO_FIELDS)[number]["key"]

export function getSiteSeoDefault(
  field: Pick<SiteSeoField, "default" | "defaults">,
  locale: Locale
) {
  return field.defaults?.[locale] ?? field.default
}
