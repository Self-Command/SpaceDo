import {
  boolean,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core"

import { media } from "./media"

const timestamps = {
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
}

const sortOrder = integer("sort_order").notNull().default(0)

/** A localized recommendation shown on the home page and testimonials page. */
export const testimonial = pgTable(
  "testimonial",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    locale: text("locale").notNull().default("zh"),
    authorName: text("author_name").notNull(),
    authorTagline: text("author_tagline").notNull().default(""),
    authorUrl: text("author_url").notNull().default(""),
    quote: text("quote").notNull(),
    date: text("date").notNull().default(""),
    avatarMediaId: uuid("avatar_media_id").references(() => media.id, {
      onDelete: "set null",
    }),
    isVerified: boolean("is_verified").notNull().default(false),
    isFeatured: boolean("is_featured").notNull().default(false),
    enabled: boolean("enabled").notNull().default(true),
    sortOrder,
    ...timestamps,
  },
  (table) => [
    index("testimonial_locale_order_idx").on(table.locale, table.sortOrder),
  ]
)

/** A localized milestone displayed on the timeline page. */
export const timelineMilestone = pgTable(
  "timeline_milestone",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    locale: text("locale").notNull().default("zh"),
    year: integer("year").notNull(),
    content: text("content").notNull().default(""),
    imageMediaId: uuid("image_media_id").references(() => media.id, {
      onDelete: "set null",
    }),
    enabled: boolean("enabled").notNull().default(true),
    sortOrder,
    ...timestamps,
  },
  (table) => [
    index("timeline_locale_order_idx").on(table.locale, table.sortOrder),
  ]
)

/** Organization sponsors and individual GitHub sponsors. */
export const sponsor = pgTable(
  "sponsor",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    kind: text("kind").notNull().default("organization"),
    name: text("name").notNull(),
    url: text("url").notNull().default(""),
    tier: text("tier").notNull().default("silver"),
    logoSlug: text("logo_slug"),
    logoMediaId: uuid("logo_media_id").references(() => media.id, {
      onDelete: "set null",
    }),
    githubUsername: text("github_username").notNull().default(""),
    enabled: boolean("enabled").notNull().default(true),
    sortOrder,
    ...timestamps,
  },
  (table) => [index("sponsor_kind_order_idx").on(table.kind, table.sortOrder)]
)

/** A Craft item. Media can be an uploaded file or a hosted asset URL. */
export const craftItem = pgTable(
  "craft_item",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    locale: text("locale").notNull().default("zh"),
    description: text("description").notNull(),
    mediaKind: text("media_kind").notNull().default("image"),
    mediaUrl: text("media_url").notNull().default(""),
    posterUrl: text("poster_url").notNull().default(""),
    alt: text("alt").notNull().default(""),
    width: integer("width").notNull().default(0),
    height: integer("height").notNull().default(0),
    publishedAt: text("published_at").notNull().default(""),
    registryHref: text("registry_href").notNull().default(""),
    xPostUrl: text("x_post_url").notNull().default(""),
    pickedByBestDesignsOnX: boolean("picked_by_best_designs_on_x")
      .notNull()
      .default(false),
    enabled: boolean("enabled").notNull().default(true),
    sortOrder,
    ...timestamps,
  },
  (table) => [index("craft_locale_order_idx").on(table.locale, table.sortOrder)]
)

/**
 * Registry listings for both code-backed items (metadata overrides only) and
 * database-backed custom components (`source_code`). Custom code is compiled
 * and rendered only inside an isolated preview sandbox.
 */
export const registryOverride = pgTable(
  "registry_override",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    kind: text("kind").notNull(),
    name: text("name").notNull(),
    locale: text("locale").notNull().default("zh"),
    title: text("title").notNull().default(""),
    description: text("description").notNull().default(""),
    /** TSX source for database-backed custom entries; empty for code items. */
    sourceCode: text("source_code").notNull().default(""),
    category: text("category").notNull().default(""),
    href: text("href").notNull().default(""),
    previewMediaId: uuid("preview_media_id").references(() => media.id, {
      onDelete: "set null",
    }),
    enabled: boolean("enabled").notNull().default(true),
    sortOrder,
    ...timestamps,
  },
  (table) => [
    index("registry_override_kind_order_idx").on(table.kind, table.sortOrder),
  ]
)
