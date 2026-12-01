import { localizedPath, stripLocalePrefix } from "@/i18n/path"
import type { AppLocale } from "@/i18n/routing"

export const CONSOLE_BASE_PATH = "/console" as const
export const CONSOLE_LOGIN_PATH = `${CONSOLE_BASE_PATH}/login` as const
export const CONSOLE_API_BASE_PATH = "/api/console" as const
export const CONSOLE_DEV_LOGIN_PATH =
  `${CONSOLE_API_BASE_PATH}/dev-login` as const
export const CONSOLE_MEDIA_API_PATH = `${CONSOLE_API_BASE_PATH}/media` as const

export type ConsoleHref = `${typeof CONSOLE_BASE_PATH}${string}`

export function consolePath(
  locale: AppLocale,
  path: string = CONSOLE_BASE_PATH
) {
  const normalized = path.startsWith("/") ? path : `/${path}`
  const consoleHref =
    normalized === CONSOLE_BASE_PATH ||
    normalized.startsWith(`${CONSOLE_BASE_PATH}/`)
      ? normalized
      : `${CONSOLE_BASE_PATH}${normalized === "/" ? "" : normalized}`

  return localizedPath(locale, consoleHref)
}

export function consolePathname(pathname: string) {
  return stripLocalePrefix(pathname).pathname
}
