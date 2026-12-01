import type { AppLocale } from "./routing"

export const LOCALE_COOKIE_NAME = "NEXT_LOCALE"

export function setLocaleCookie(locale: AppLocale) {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : ""
  document.cookie = `${LOCALE_COOKIE_NAME}=${locale}; path=/; max-age=31536000; SameSite=Lax${secure}`
}
