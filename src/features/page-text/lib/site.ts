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
  {
    id: "site",
    label: "Site identity",
    description: "Search title, description and keywords for the whole site.",
  },
  {
    id: "icons",
    label: "Site icons",
    description: "Favicon, app icons and social sharing images.",
  },
  {
    id: "manifest",
    label: "Manifest appearance",
    description: "Installed app colors and language.",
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
  fallback?: SeoPageId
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
    key: "siteTitleZh",
    group: "site",
    label: "站点中文标题",
    description: "首页和默认页面使用的站点标题；留空使用静态默认值。",
    default: "",
    limit: 80,
    multiline: false,
    keepParagraphs: false,
  },
  {
    key: "siteTitleEn",
    group: "site",
    label: "Site title (English)",
    description: "Default site title for English pages.",
    default: "",
    limit: 80,
    multiline: false,
    keepParagraphs: false,
  },
  {
    key: "siteDescriptionZh",
    group: "site",
    label: "站点中文描述",
    description: "默认搜索和分享描述；留空使用静态默认值。",
    default: "",
    limit: 300,
    multiline: true,
    keepParagraphs: false,
  },
  {
    key: "siteDescriptionEn",
    group: "site",
    label: "Site description (English)",
    description: "Default English search and sharing description.",
    default: "",
    limit: 300,
    multiline: true,
    keepParagraphs: false,
  },
  {
    key: "siteKeywordsZh",
    group: "site",
    label: "站点中文关键词",
    description: "逗号分隔，留空使用静态默认值。",
    default: "",
    limit: 500,
    multiline: false,
    keepParagraphs: false,
  },
  {
    key: "siteKeywordsEn",
    group: "site",
    label: "Site keywords (English)",
    description: "Comma-separated keywords.",
    default: "",
    limit: 500,
    multiline: false,
    keepParagraphs: false,
  },
  {
    key: "faviconUrl",
    group: "icons",
    label: "Favicon URL",
    description: "例如 /brand/favicon.ico 或媒体库 URL；留空使用默认 SVG。",
    default: "",
    limit: 500,
    multiline: false,
    keepParagraphs: false,
  },
  {
    key: "icon192Url",
    group: "icons",
    label: "192px icon URL",
    description: "PWA 和 Apple touch icon 使用。",
    default: "",
    limit: 500,
    multiline: false,
    keepParagraphs: false,
  },
  {
    key: "icon512Url",
    group: "icons",
    label: "512px icon URL",
    description: "PWA 高分辨率图标。",
    default: "",
    limit: 500,
    multiline: false,
    keepParagraphs: false,
  },
  {
    key: "maskableUrl",
    group: "icons",
    label: "Maskable icon URL",
    description: "Android maskable 图标。",
    default: "",
    limit: 500,
    multiline: false,
    keepParagraphs: false,
  },
  {
    key: "appleTouchUrl",
    group: "icons",
    label: "Apple touch icon URL",
    description: "建议 180×180 PNG。",
    default: "",
    limit: 500,
    multiline: false,
    keepParagraphs: false,
  },
  {
    key: "ogImageUrl",
    group: "icons",
    label: "默认 OG 图片 URL",
    description: "社交分享默认图；留空使用动态 OG 路由。",
    default: "",
    limit: 500,
    multiline: false,
    keepParagraphs: false,
  },
  {
    key: "ogFallbackUrl",
    group: "icons",
    label: "OG 静态备用图 URL",
    description: "动态 OG 失败时的备用图。",
    default: "",
    limit: 500,
    multiline: false,
    keepParagraphs: false,
  },
  {
    key: "manifestThemeColor",
    group: "manifest",
    label: "Manifest theme color",
    description: "例如 #ffffff。",
    default: "#ffffff",
    limit: 32,
    multiline: false,
    keepParagraphs: false,
  },
  {
    key: "manifestBackgroundColor",
    group: "manifest",
    label: "Manifest background color",
    description: "例如 #09090b。",
    default: "#09090b",
    limit: 32,
    multiline: false,
    keepParagraphs: false,
  },
  {
    key: "manifestLang",
    group: "manifest",
    label: "Manifest language",
    description: "例如 zh-CN 或 en。",
    default: "zh-CN",
    limit: 32,
    multiline: false,
    keepParagraphs: false,
  },
  {
    key: "robotsNoindex",
    group: "site",
    label: "Robots noindex",
    description: "true 时全站 noindex；留空使用部署环境配置。",
    default: "",
    limit: 16,
    multiline: false,
    keepParagraphs: false,
  },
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
