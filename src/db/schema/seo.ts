import { pgTable, primaryKey, text, timestamp } from "drizzle-orm/pg-core"

/**
 * Page texts edited at /admin/page-text, one row per page and language:
 * the search and sharing title and description, and for some pages the
 * heading shown on the page. Pages without a row use the defaults in
 * `src/features/page-text/lib/pages.ts`; an empty field falls back the
 * same way. (Named before the section grew beyond SEO.)
 */
export const seoPage = pgTable(
  "seo_page",
  {
    page: text("page").notNull(),
    locale: text("locale").notNull(),
    title: text("title").notNull().default(""),
    description: text("description").notNull().default(""),
    tagline: text("tagline").notNull().default(""),
    heading: text("heading").notNull().default(""),
    intro: text("intro").notNull().default(""),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [primaryKey({ columns: [table.page, table.locale] })]
)
