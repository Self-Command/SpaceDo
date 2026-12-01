import { enUS, zhCN, type Locale } from "date-fns/locale"

export type FormatLocale = "zh" | "en"

type DateInput = Date | number | string

/**
 * Format settings are selected explicitly by the active site locale. This
 * keeps server and client output deterministic regardless of the host or
 * browser locale.
 *
 * Module-level because constructing an `Intl` formatter is the expensive part,
 * not formatting with it.
 */
const NUMBER_FORMATTERS = {
  zh: new Intl.NumberFormat("zh-CN"),
  en: new Intl.NumberFormat("en-US"),
} satisfies Record<FormatLocale, Intl.NumberFormat>

const COMPACT_NUMBER_FORMATTERS = {
  zh: new Intl.NumberFormat("zh-CN", {
    notation: "compact",
    compactDisplay: "short",
  }),
  en: new Intl.NumberFormat("en-US", {
    notation: "compact",
    compactDisplay: "short",
  }),
} satisfies Record<FormatLocale, Intl.NumberFormat>

const DATE_FNS_LOCALES = {
  zh: zhCN,
  en: enUS,
} satisfies Record<FormatLocale, Locale>

const INTL_LOCALES = {
  zh: "zh-CN",
  en: "en-US",
} satisfies Record<FormatLocale, string>

const DEFAULT_DATE_OPTIONS = {
  year: "numeric",
  month: "short",
  day: "numeric",
} satisfies Intl.DateTimeFormatOptions

export function formatNumber(
  value: number,
  locale: FormatLocale = "zh"
): string {
  return NUMBER_FORMATTERS[locale].format(value)
}

export function formatCompactNumber(
  value: number,
  locale: FormatLocale = "zh"
): string {
  return COMPACT_NUMBER_FORMATTERS[locale].format(value)
}

export function formatDate(
  value: DateInput,
  locale: FormatLocale = "zh",
  options: Intl.DateTimeFormatOptions = DEFAULT_DATE_OPTIONS
): string {
  const date = value instanceof Date ? value : new Date(value)

  if (Number.isNaN(date.getTime())) {
    return ""
  }

  return new Intl.DateTimeFormat(INTL_LOCALES[locale], options).format(date)
}

export function getDateFnsLocale(locale: FormatLocale): Locale {
  return DATE_FNS_LOCALES[locale]
}

export function toFormatLocale(locale: string): FormatLocale {
  return locale.trim().toLowerCase().startsWith("en") ? "en" : "zh"
}

export type DurationParts = {
  hours: number
  minutes: number
  seconds: number
}

export function getDurationParts(seconds: number): DurationParts {
  const totalSeconds = Math.round(seconds)

  return {
    hours: Math.floor(totalSeconds / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  }
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`

  const units = ["KB", "MB", "GB"] as const
  let value = bytes / 1024
  let unit = 0

  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit += 1
  }

  return `${value >= 10 ? Math.round(value) : value.toFixed(1)} ${units[unit]}`
}

/**
 * Formats a duration given in seconds into a compact localized string.
 * Zero-valued units are omitted; a zero duration renders as `0s` in English
 * and `0秒` in Chinese.
 */
export function formatDuration(
  seconds: number,
  locale: FormatLocale = "en"
): string {
  const { hours, minutes, seconds: secs } = getDurationParts(seconds)
  const units = {
    en: { hours: "h", minutes: "m", seconds: "s" },
    zh: { hours: "小时", minutes: "分钟", seconds: "秒" },
  }[locale]
  const parts: string[] = []
  if (hours > 0) parts.push(`${hours}${units.hours}`)
  if (minutes > 0) parts.push(`${minutes}${units.minutes}`)
  if (secs > 0) parts.push(`${secs}${units.seconds}`)

  return parts.length > 0 ? parts.join(" ") : `0${units.seconds}`
}
