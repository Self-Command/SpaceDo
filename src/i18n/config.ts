/**
 * Site languages. Chinese is the default locale and has no URL prefix
 * (`/blog`), English is served under `/en`.
 */
export const LOCALES = ["zh", "en"] as const

export type Locale = (typeof LOCALES)[number]

export const DEFAULT_LOCALE: Locale = "zh"

/** Request header set by src/proxy.ts on localized routes. */
export const LOCALE_HEADER = "x-site-locale"

export const LOCALE_LABELS: Record<Locale, string> = {
  zh: "中文",
  en: "English",
}

/** BCP 47 tags for `lang`, `hreflang` and Open Graph. */
export const LOCALE_TAGS: Record<Locale, string> = {
  zh: "zh-CN",
  en: "en-US",
}

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value)
}

/** Prefixes a path with the locale unless it is the default one. */
export function localizePath(locale: Locale, path: string) {
  return locale === DEFAULT_LOCALE ? path : `/${locale}${path}`
}
