import { defineRouting } from "next-intl/routing"

export const routing = defineRouting({
  locales: ["zh", "en"],
  defaultLocale: "zh",
  localePrefix: "as-needed",
  localeDetection: false,
})

export type AppLocale = (typeof routing.locales)[number]
