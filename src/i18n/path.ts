import { hasLocale } from "next-intl"

import { isPathEnabled } from "@/config/features"

import { routing, type AppLocale } from "./routing"

type LocalizedPath = {
  locale: AppLocale
  pathname: string
}

const NON_LOCALIZED_PATHS = new Set([
  "/vcard",
  "/rss",
  "/registry/rss",
  "/blog/rss",
  "/blocks/rss",
])

export function isNonLocalizedPath(pathname: string): boolean {
  return NON_LOCALIZED_PATHS.has(pathname)
}

export function hasLocalePrefix(pathname: string): boolean {
  const firstSegment = pathname.split("/").filter(Boolean)[0]

  return Boolean(firstSegment && hasLocale(routing.locales, firstSegment))
}

export function localizedPath(locale: AppLocale, path: string) {
  const normalized = path.startsWith("/") ? path : `/${path}`
  if (
    locale === routing.defaultLocale ||
    normalized === "/en" ||
    normalized.startsWith("/en/")
  ) {
    return normalized
  }

  return normalized === "/" ? "/en" : `/en${normalized}`
}

export function stripLocalePrefix(pathname: string): LocalizedPath {
  const normalized = pathname.startsWith("/") ? pathname : `/${pathname}`
  const segments = normalized.split("/").filter(Boolean)
  const firstSegment = segments[0]

  if (firstSegment && hasLocale(routing.locales, firstSegment)) {
    return {
      locale: firstSegment,
      pathname: segments.length > 1 ? `/${segments.slice(1).join("/")}` : "/",
    }
  }

  return {
    locale: routing.defaultLocale,
    pathname: normalized,
  }
}

export function getFeatureRedirect(
  pathname: string,
  fallbackLocale: AppLocale = routing.defaultLocale
): string | null {
  const localizedPath = stripLocalePrefix(pathname)

  if (isPathEnabled(localizedPath.pathname)) {
    return null
  }

  const effectiveLocale = hasLocalePrefix(pathname)
    ? localizedPath.locale
    : fallbackLocale

  return effectiveLocale === routing.defaultLocale ? "/" : `/${effectiveLocale}`
}
