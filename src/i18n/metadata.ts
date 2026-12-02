import "server-only"

import type { Metadata } from "next"
import enMetadata from "@/i18n/messages/en/metadata.json"
import zhMetadata from "@/i18n/messages/zh/metadata.json"

import { SITE_INFO } from "@/config/site"
import { getPublicProfile } from "@/features/content/public-content"
import { getSiteSeo } from "@/features/page-text/data/queries"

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

export async function getSiteMetadata(locale: AppLocale): Promise<Metadata> {
  const copy = METADATA[locale].site
  const site = await getSiteSeo(locale).catch(() => null)
  const profile = await getPublicProfile(locale).catch(() => null)
  const title =
    (locale === "zh" ? site?.siteTitleZh : site?.siteTitleEn)?.trim() ||
    copy.title
  const description =
    (locale === "zh"
      ? site?.siteDescriptionZh
      : site?.siteDescriptionEn
    )?.trim() || copy.description
  const configuredKeywords =
    (locale === "zh" ? site?.siteKeywordsZh : site?.siteKeywordsEn)
      ?.split(",")
      .map((keyword) => keyword.trim())
      .filter(Boolean) ?? []
  const keywords =
    configuredKeywords.length > 0
      ? configuredKeywords
      : profile?.keywords.length
        ? profile.keywords
        : copy.keywords.split(",").map((keyword) => keyword.trim())
  const siteName = site?.manifestShortName?.trim() || SITE_INFO.name
  const image =
    site?.ogImageUrl ||
    profile?.ogImage ||
    localizedPath(
      locale,
      `/og/simple?title=${encodeURIComponent(title)}&description=${encodeURIComponent(description)}`
    )
  const icon = site?.faviconUrl || "/favicon.ico"
  const appleIcon = site?.appleTouchUrl || "/brand/apple-touch-icon.png"

  return {
    metadataBase: new URL(SITE_INFO.url),
    title: {
      default: title,
      template: `%s – ${siteName}`,
    },
    description,
    keywords,
    authors: [{ name: siteName, url: localizedPath(locale, "/") }],
    creator: siteName,
    alternates: {
      canonical: localizedPath(locale, "/"),
      languages: getLanguageAlternates("/"),
    },
    openGraph: {
      type: "profile",
      locale: OG_LOCALE[locale],
      alternateLocale: OG_LOCALE[locale === "zh" ? "en" : "zh"],
      siteName,
      title,
      description,
      url: localizedPath(locale, "/"),
      images: [{ url: image, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image],
    },
    manifest: "/manifest.webmanifest",
    applicationName: siteName,
    appleWebApp: {
      capable: true,
      title: siteName,
      statusBarStyle: "default",
    },
    robots:
      site?.robotsNoindex === "true"
        ? { index: false, follow: false }
        : undefined,
    icons: {
      icon: [
        {
          url: icon,
          sizes: "any",
          type: icon.endsWith(".svg")
            ? "image/svg+xml"
            : icon.endsWith(".ico")
              ? "image/x-icon"
              : "image/png",
        },
        {
          url: "/brand/icon.svg",
          sizes: "any",
          type: "image/svg+xml",
        },
        {
          url: site?.icon192Url || "/brand/icon-192.png",
          sizes: "192x192",
          type: "image/png",
        },
        {
          url: site?.icon512Url || "/brand/icon-512.png",
          sizes: "512x512",
          type: "image/png",
        },
      ],
      apple: {
        url: appleIcon,
        type: "image/png",
        sizes: "180x180",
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
