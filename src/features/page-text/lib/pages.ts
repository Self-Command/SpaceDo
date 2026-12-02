import { DEFAULT_LOCALE, LOCALES, type Locale } from "@/i18n/config"
import { getMessages } from "@/i18n/messages"

/** Placeholders usable in page text templates. */
export const SEO_VARIABLES = {
  name: { label: "Display name from the profile" },
  jobTitle: { label: "Job title from the profile" },
  postTitle: { label: "Title of the post" },
  postSummary: { label: "Summary of the post" },
  postDate: { label: "Publish date of the post" },
} as const

export type SeoVariable = keyof typeof SEO_VARIABLES
export type SeoVariables = Partial<Record<SeoVariable, string>>

/** Search and sharing texts, then the heading shown on the page. */
export const PAGE_TEXT_FIELDS = [
  "title",
  "description",
  "tagline",
  "heading",
  "intro",
] as const

export type PageTextField = (typeof PAGE_TEXT_FIELDS)[number]
export type SeoTemplate = Record<PageTextField, string>

/** The fields shown on the page itself, for pages that have a heading. */
export const ON_PAGE_FIELDS = ["tagline", "heading", "intro"] as const

function texts(values: Partial<SeoTemplate>): SeoTemplate {
  return {
    title: "",
    description: "",
    tagline: "",
    heading: "",
    intro: "",
    ...values,
  }
}

export type SeoPageConfig = {
  id: string
  label: string
  /** Shown in the admin next to the label. */
  path: string
  locales: readonly Locale[]
  variables: readonly SeoVariable[]
  /** Whether the page heading (tagline, heading, intro) is editable. */
  onPage: boolean
  defaults: Partial<Record<Locale, SeoTemplate>>
}

const PROFILE_VARIABLES = ["name", "jobTitle"] as const

function blogDefaults(locale: Locale): SeoTemplate {
  const messages = getMessages(locale)
  const t = messages.blog
  return texts({
    title: `${messages.metadata.blog.title} – {name}`,
    description: messages.metadata.blog.description,
    tagline: t.tagline,
    heading: t.description,
  })
}

const POST_DEFAULT = texts({
  title: "{postTitle} – {name}",
  description: "{postSummary}",
})

function homeDefaults(locale: Locale): SeoTemplate {
  const t = getMessages(locale)
  return texts({
    title: t.metadata.home.title,
    description: t.metadata.home.description,
  })
}

function bookmarksDefaults(locale: Locale): SeoTemplate {
  const t = getMessages(locale)
  return texts({
    title: `${t.metadata.bookmarks.title} – {name}`,
    description: t.metadata.bookmarks.description,
    tagline: t.bookmarks.tagline,
    heading: t.bookmarks.heading,
    intro: t.bookmarks.description,
  })
}

function metadataDefaults(
  locale: Locale,
  key:
    | "blocks"
    | "components"
    | "craft"
    | "insights"
    | "testimonials"
    | "timeline"
): SeoTemplate {
  const messages = getMessages(locale)
  const copy = messages.metadata[key]
  return texts({
    title: copy.title,
    description: copy.description,
  })
}

function sponsorsDefaults(locale: Locale): SeoTemplate {
  const messages = getMessages(locale)
  return texts({
    title: messages.componentsUi.sponsors.title,
    description: messages.componentsUi.sponsors.description,
  })
}

function statsDefaults(locale: Locale): SeoTemplate {
  const messages = getMessages(locale)
  return texts({
    title: messages.wakatime.meta.title,
    description: messages.wakatime.meta.description,
  })
}

function chatDefaults(locale: Locale): SeoTemplate {
  const messages = getMessages(locale)
  return texts({
    title: messages.chat.meta.title,
    description: messages.chat.meta.description,
  })
}

/**
 * Pages whose texts can be edited in the admin, in the order they are
 * listed there. The defaults reproduce the original texts.
 */
export const SEO_PAGES = [
  {
    id: "home",
    label: "Home",
    path: "/",
    locales: LOCALES,
    variables: PROFILE_VARIABLES,
    onPage: false,
    defaults: { zh: homeDefaults("zh"), en: homeDefaults("en") },
  },
  {
    id: "blog",
    label: "Blog",
    path: "/blog",
    locales: LOCALES,
    variables: PROFILE_VARIABLES,
    onPage: true,
    defaults: { zh: blogDefaults("zh"), en: blogDefaults("en") },
  },
  {
    id: "blogPost",
    label: "Blog post",
    path: "/blog/[slug]",
    locales: LOCALES,
    variables: [...PROFILE_VARIABLES, "postTitle", "postSummary", "postDate"],
    onPage: false,
    defaults: { zh: POST_DEFAULT, en: POST_DEFAULT },
  },
  {
    id: "bookmarks",
    label: "Bookmarks",
    path: "/bookmarks",
    locales: LOCALES,
    variables: PROFILE_VARIABLES,
    onPage: true,
    defaults: {
      zh: bookmarksDefaults("zh"),
      en: bookmarksDefaults("en"),
    },
  },
  {
    id: "notFound",
    label: "Not found",
    path: "404",
    locales: LOCALES,
    variables: PROFILE_VARIABLES,
    onPage: false,
    defaults: {
      zh: texts({ title: "页面不存在 – {name}" }),
      en: texts({ title: "Page Not Found – {name}" }),
    },
  },
  {
    id: "craft",
    label: "Craft",
    path: "/craft",
    locales: LOCALES,
    variables: PROFILE_VARIABLES,
    onPage: false,
    defaults: {
      zh: metadataDefaults("zh", "craft"),
      en: metadataDefaults("en", "craft"),
    },
  },
  {
    id: "insights",
    label: "Insights",
    path: "/insights",
    locales: LOCALES,
    variables: PROFILE_VARIABLES,
    onPage: false,
    defaults: {
      zh: metadataDefaults("zh", "insights"),
      en: metadataDefaults("en", "insights"),
    },
  },
  {
    id: "testimonials",
    label: "Testimonials",
    path: "/testimonials",
    locales: LOCALES,
    variables: PROFILE_VARIABLES,
    onPage: false,
    defaults: {
      zh: metadataDefaults("zh", "testimonials"),
      en: metadataDefaults("en", "testimonials"),
    },
  },
  {
    id: "timeline",
    label: "Timeline",
    path: "/timeline",
    locales: LOCALES,
    variables: PROFILE_VARIABLES,
    onPage: false,
    defaults: {
      zh: metadataDefaults("zh", "timeline"),
      en: metadataDefaults("en", "timeline"),
    },
  },
  {
    id: "blocks",
    label: "Blocks",
    path: "/blocks",
    locales: LOCALES,
    variables: PROFILE_VARIABLES,
    onPage: false,
    defaults: {
      zh: metadataDefaults("zh", "blocks"),
      en: metadataDefaults("en", "blocks"),
    },
  },
  {
    id: "components",
    label: "Components",
    path: "/components",
    locales: LOCALES,
    variables: PROFILE_VARIABLES,
    onPage: false,
    defaults: {
      zh: metadataDefaults("zh", "components"),
      en: metadataDefaults("en", "components"),
    },
  },
  {
    id: "sponsors",
    label: "Sponsors",
    path: "/sponsors",
    locales: LOCALES,
    variables: PROFILE_VARIABLES,
    onPage: false,
    defaults: {
      zh: sponsorsDefaults("zh"),
      en: sponsorsDefaults("en"),
    },
  },
  {
    id: "stats",
    label: "Stats",
    path: "/stats",
    locales: LOCALES,
    variables: PROFILE_VARIABLES,
    onPage: false,
    defaults: {
      zh: statsDefaults("zh"),
      en: statsDefaults("en"),
    },
  },
  {
    id: "chat",
    label: "Chat",
    path: "/chat",
    locales: LOCALES,
    variables: PROFILE_VARIABLES,
    onPage: false,
    defaults: {
      zh: chatDefaults("zh"),
      en: chatDefaults("en"),
    },
  },
] as const satisfies readonly SeoPageConfig[]

export type SeoPageId = (typeof SEO_PAGES)[number]["id"]

export function getSeoPage(id: string): SeoPageConfig | undefined {
  return SEO_PAGES.find((page) => page.id === id)
}

export function getDefaultTemplate(id: SeoPageId, locale: Locale): SeoTemplate {
  const page = getSeoPage(id)!
  return page.defaults[locale] ?? page.defaults[DEFAULT_LOCALE]!
}

/** Pages other than home use the home description when theirs is empty. */
export const DESCRIPTION_FALLBACK_PAGE: SeoPageId = "home"

/** Recommended maximum lengths before search engines truncate. */
export const SEO_LIMITS = { title: 60, description: 160 } as const

/** Suggested lengths for the page heading, to keep the layout tidy. */
export const ON_PAGE_LIMITS = { tagline: 30, heading: 80, intro: 200 } as const
