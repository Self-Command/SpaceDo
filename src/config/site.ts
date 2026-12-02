import type { Metadata } from "next"

import { SOCIAL } from "@/features/portfolio/data/social-links"
import { USER } from "@/features/portfolio/data/user"

import { BRAND_NAME } from "./brand"
import { FEATURES } from "./features"

export const SITE_INFO = {
  name: BRAND_NAME,
  url: process.env.NEXT_PUBLIC_APP_URL || "https://dev.spacedo.org",
  ogImage: USER.ogImage,
  ogVideo: USER.ogVideo,
  description: USER.bio,
  keywords: USER.keywords,
}

// Metadata merges shallowly, so a page's openGraph must spread this to keep it.
export const SITE_OPEN_GRAPH = {
  siteName: SITE_INFO.name,
  url: "/",
  type: "profile",
  locale: "en_US",
  firstName: USER.firstName,
  lastName: USER.lastName,
  username: USER.username,
  gender: USER.gender,
  images: [
    {
      url: SITE_INFO.ogImage,
      width: 1200,
      height: 630,
      alt: SITE_INFO.name,
    },
  ],
} satisfies Metadata["openGraph"]

export const LICENSE = {
  name: "MIT License",
  url: "https://github.com/Self-Command/SpaceDo/blob/main/LICENSE",
}

export const META_THEME_COLORS = {
  light: "#ffffff",
  dark: "#09090b",
}

// Nav follows the feature switches, so a section that is off leaves no dead
// link behind.
type SiteNavKey =
  | "home"
  | "blog"
  | "bookmarks"
  | "insights"
  | "testimonials"
  | "timeline"
  | "stats"
  | "resume"
  | "chat"

export type SiteNavItem = {
  key: SiteNavKey
  href: string
}

export const MAIN_NAV: SiteNavItem[] = [
  ...(FEATURES.blog ? [{ key: "blog" as const, href: "/blog" }] : []),
  ...(FEATURES.bookmarks
    ? [{ key: "bookmarks" as const, href: "/bookmarks" }]
    : []),
  ...(FEATURES.insights
    ? [{ key: "insights" as const, href: "/insights" }]
    : []),
  ...(FEATURES.testimonials
    ? [{ key: "testimonials" as const, href: "/testimonials" }]
    : []),
  ...(FEATURES.timeline
    ? [{ key: "timeline" as const, href: "/timeline" }]
    : []),
]

export const MORE_NAV: SiteNavItem[] = [
  ...(FEATURES.wakatime ? [{ key: "stats" as const, href: "/stats" }] : []),
  ...(FEATURES.resume ? [{ key: "resume" as const, href: "/resume" }] : []),
  ...(FEATURES.chat ? [{ key: "chat" as const, href: "/chat" }] : []),
]

export const MOBILE_NAV: SiteNavItem[] = [
  {
    key: "home" as const,
    href: "/",
  },
  ...MAIN_NAV,
  ...MORE_NAV,
]

export type SiteHeaderActionKey =
  | "command"
  | "github"
  | "language"
  | "sound"
  | "theme"

export type SiteHeaderAction = {
  key: SiteHeaderActionKey
}

export const HEADER_ACTIONS: SiteHeaderAction[] = [
  { key: "command" },
  { key: "github" },
  { key: "language" },
  { key: "sound" },
  { key: "theme" },
]

export type SiteFooterItemKey =
  | "craftedBy"
  | "build"
  | "date"
  | "registry"
  | "deployedOn"
  | "sourceCode"
  | "license"
  | "typeface"
  | "stack"
  | "analytics"
  | "forAgents"
  | "inspiredBy"
  | "links"
  | "approvedBy"
  | "custom"

export type SiteFooterItem = {
  key: SiteFooterItemKey
}

export const FOOTER_ITEMS: SiteFooterItem[] = [
  { key: "craftedBy" },
  { key: "build" },
  { key: "date" },
  { key: "registry" },
  { key: "deployedOn" },
  { key: "sourceCode" },
  { key: "license" },
  { key: "typeface" },
  { key: "stack" },
  { key: "analytics" },
  { key: "forAgents" },
  { key: "inspiredBy" },
  { key: "links" },
  { key: "approvedBy" },
]

export const X_HANDLE = SOCIAL.x.handle
export const GITHUB_USERNAME = SOCIAL.github.handle
export const SOURCE_CODE_GITHUB_REPO = "Self-Command/SpaceDo"
export const SOURCE_CODE_GITHUB_URL = "https://github.com/Self-Command/SpaceDo"

export const SPONSORSHIP_URL = "https://github.com/sponsors/Self-Command"

export const UTM_PARAMS = {
  utm_source: "dev.spacedo.org",
}
