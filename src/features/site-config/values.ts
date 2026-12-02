import "server-only"

import { getDb } from "@/db"
import { siteConfig } from "@/db/schema/site-config"
import { eq } from "drizzle-orm"

export const SITE_CONFIG_KEYS = {
  aiProvider: "ai_provider",
  appearance: "appearance",
  features: "features",
  footer: "footer",
  integrations: "integrations",
  navigation: "navigation",
  numbers: "numbers",
  recognition: "recognition",
} as const

export type SiteConfigKey =
  (typeof SITE_CONFIG_KEYS)[keyof typeof SITE_CONFIG_KEYS]

export async function getSiteConfigValue<T>(
  key: SiteConfigKey
): Promise<T | null> {
  const [row] = await getDb()
    .select({ value: siteConfig.value })
    .from(siteConfig)
    .where(eq(siteConfig.key, key))
    .limit(1)

  return (row?.value as T | undefined) ?? null
}

export async function setSiteConfigValue(key: SiteConfigKey, value: unknown) {
  await getDb()
    .insert(siteConfig)
    .values({ key, value })
    .onConflictDoUpdate({
      target: siteConfig.key,
      set: { value, updatedAt: new Date() },
    })
}
