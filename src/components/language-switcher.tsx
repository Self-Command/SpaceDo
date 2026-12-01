"use client"

import { setLocaleCookie } from "@/i18n/locale-cookie"
import { getPathname, usePathname } from "@/i18n/navigation"
import { routing, type AppLocale } from "@/i18n/routing"
import { useLocale, useTranslations } from "next-intl"

import { cn } from "@/lib/utils"

export function LanguageSwitcher() {
  const locale = useLocale()
  const pathname = usePathname()
  const t = useTranslations("common")

  const switchLocale = (nextLocale: AppLocale) => {
    if (nextLocale === locale) {
      return
    }

    const href = `${pathname}${window.location.search}${window.location.hash}`
    const target = getPathname({
      href,
      locale: nextLocale,
      forcePrefix: nextLocale !== routing.defaultLocale,
    })

    setLocaleCookie(nextLocale)
    window.location.assign(target)
  }

  return (
    <div
      className="flex items-center font-mono text-[0.625rem]/none font-medium tracking-wide"
      role="group"
      aria-label={t("language")}
    >
      {routing.locales.map((itemLocale) => {
        const isActive = itemLocale === locale
        const label = itemLocale === "zh" ? t("chinese") : t("english")

        return (
          <button
            key={itemLocale}
            type="button"
            className={cn(
              "h-7 px-1.5 transition-colors outline-none select-none focus-visible:ring-2 focus-visible:ring-ring",
              isActive
                ? "text-foreground"
                : "text-muted-foreground hover:text-foreground"
            )}
            aria-pressed={isActive}
            onClick={() => switchLocale(itemLocale)}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
