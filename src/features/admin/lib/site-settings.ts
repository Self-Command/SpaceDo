import "server-only"

import { getDb, schema } from "@/db"

type SiteSettingsUpdate = Partial<
  Omit<typeof schema.siteSettings.$inferInsert, "id">
>

/** Upsert the singleton row so a missing seed cannot swallow admin saves. */
export async function updateSiteSettings(values: SiteSettingsUpdate) {
  await getDb()
    .insert(schema.siteSettings)
    .values({ id: 1, ...values })
    .onConflictDoUpdate({
      target: schema.siteSettings.id,
      set: values,
    })
}
