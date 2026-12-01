import "server-only"

import type { Metadata } from "next"
import enMetadata from "@/i18n/messages/en/metadata.json"
import zhMetadata from "@/i18n/messages/zh/metadata.json"

import { SITE_INFO } from "@/config/site"

import { localizedPath } from "./path"
import type { AppLocale } from "./routing"

export { localizedPath } from "./path"

const METADATA = {
  en: enMetadata,
  zh: zhMetadata,
} as const

const OG_LOCALE = {
  en: "en_US",
  zh: "zh_CN",
} as const

export type MetadataPageKey =
  | "home"
  | "blog"
  | "bookmarks"
  | "craft"
  | "insights"
  | "testimonials"
  | "timeline"
  | "blocks"

export function getLanguageAlternates(path: string) {
  return {
    "zh-CN": localizedPath("zh", path),
    en: localizedPath("en", path),
    "x-default": localizedPath("zh", path),
  }
}

export function getMetadataCopy(locale: AppLocale, key: MetadataPageKey) {
  return METADATA[locale][key]
}

export function getSiteMetadata(locale: AppLocale): Metadata {
  const copy = METADATA[locale].site
  const image = localizedPath(
    locale,
    `/og/simple?title=${encodeURIComponent(copy.title)}&description=${encodeURIComponent(copy.description)}`
  )

  return {
    metadataBase: new URL(SITE_INFO.url),
    title: {
      default: copy.title,
      template: `%s – ${SITE_INFO.name}`,
    },
    description: copy.description,
    keywords: copy.keywords.split(",").map((keyword) => keyword.trim()),
    authors: [{ name: SITE_INFO.name, url: localizedPath(locale, "/") }],
    creator: SITE_INFO.name,
    alternates: {
      canonical: localizedPath(locale, "/"),
      languages: getLanguageAlternates("/"),
    },
    openGraph: {
      type: "profile",
      locale: OG_LOCALE[locale],
      alternateLocale: OG_LOCALE[locale === "zh" ? "en" : "zh"],
      siteName: SITE_INFO.name,
      title: copy.title,
      description: copy.description,
      url: localizedPath(locale, "/"),
      images: [{ url: image, width: 1200, height: 630, alt: copy.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: copy.title,
      description: copy.description,
      images: [image],
    },
    icons: {
      icon: [
        {
          url: "/brand/icon.svg",
          sizes: "any",
          type: "image/svg+xml",
        },
      ],
      apple: {
        url: "/brand/icon-192.png",
        type: "image/png",
        sizes: "192x192",
      },
    },
  }
}

export function getCustomPageMetadata(
  locale: AppLocale,
  path: string,
  copy: { title: string; description: string },
  type: "website" | "article" = "website"
): Metadata {
  const canonical = localizedPath(locale, path)
  const image = localizedPath(
    locale,
    `/og/simple?title=${encodeURIComponent(copy.title)}&description=${encodeURIComponent(copy.description)}`
  )

  return {
    metadataBase: new URL(SITE_INFO.url),
    title: path === "/" ? { absolute: copy.title } : copy.title,
    description: copy.description,
    alternates: {
      canonical,
      languages: getLanguageAlternates(path),
    },
    openGraph: {
      type,
      locale: OG_LOCALE[locale],
      alternateLocale: OG_LOCALE[locale === "zh" ? "en" : "zh"],
      siteName: SITE_INFO.name,
      title: copy.title,
      description: copy.description,
      url: canonical,
      images: [{ url: image, width: 1200, height: 630, alt: copy.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: copy.title,
      description: copy.description,
      images: [image],
    },
  }
}

export function getPageMetadata(
  locale: AppLocale,
  path: string,
  key: MetadataPageKey,
  type: "website" | "article" = "website"
): Metadata {
  const copy = METADATA[locale][key]
  return getCustomPageMetadata(locale, path, copy, type)
}
