import type { messages } from "./messages"

declare module "next-intl" {
  interface AppConfig {
    Locale: "zh" | "en"
    Messages: typeof messages.en
  }
}
