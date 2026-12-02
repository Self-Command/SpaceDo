import { jsonb, pgTable, text, timestamp } from "drizzle-orm/pg-core"

/**
 * Small, admin-editable configuration documents that do not warrant a table
 * per feature. Values are validated at the action boundary before writing.
 */
export const siteConfig = pgTable("site_config", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
})
