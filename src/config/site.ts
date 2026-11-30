import type { Metadata, Route } from "next"

import type { NavItem } from "@/types/nav"
import { SOCIAL } from "@/features/portfolio/data/social-links"
import { USER } from "@/features/portfolio/data/user"

import { BRAND_NAME } from "./brand"
import { FEATURES } from "./features"

export const SITE_INFO = {
  name: BRAND_NAME,
  url: process.env.NEXT_PUBLIC_APP_URL || "https://example.com",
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
  url: "https://github.com/Self-Command/chanhdai.com/blob/main/LICENSE",
}

export const META_THEME_COLORS = {
  light: "#ffffff",
  dark: "#09090b",
}

// Nav follows the feature switches, so a section that is off leaves no dead
// link behind.
export const MAIN_NAV: NavItem<Route>[] = [
  ...(FEATURES.components
    ? [{ title: "Components", href: "/components" as Route }]
    : []),
  ...(FEATURES.blocks ? [{ title: "Blocks", href: "/blocks" as Route }] : []),
  ...(FEATURES.craft ? [{ title: "Craft", href: "/craft" as Route }] : []),
  ...(FEATURES.blog ? [{ title: "Blog", href: "/blog" as Route }] : []),
  ...(FEATURES.bookmarks
    ? [{ title: "Bookmarks", href: "/bookmarks" as Route }]
    : []),
  ...(FEATURES.sponsors
    ? [{ title: "Sponsors", href: "/sponsors" as Route }]
    : []),
]

export const MOBILE_NAV: NavItem<Route>[] = [
  {
    title: "Home",
    href: "/",
  },
  ...MAIN_NAV,
]

export const X_HANDLE = SOCIAL.x.handle
export const GITHUB_USERNAME = SOCIAL.github.handle
export const SOURCE_CODE_GITHUB_REPO = "Self-Command/chanhdai.com"
export const SOURCE_CODE_GITHUB_URL =
  "https://github.com/Self-Command/chanhdai.com"

export const SPONSORSHIP_URL = "https://github.com/sponsors/Self-Command"

export const UTM_PARAMS = {
  utm_source: "example.com",
}
