import {
  index,
  integer,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  type AnyPgColumn,
} from "drizzle-orm/pg-core"

/** A folder in the media library. Folders can contain other folders. */
export const mediaFolder = pgTable(
  "media_folder",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    name: text("name").notNull(),
    parentId: uuid("parent_id").references((): AnyPgColumn => mediaFolder.id, {
      onDelete: "restrict",
    }),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    uniqueIndex("media_folder_parent_name_idx").on(table.parentId, table.name),
    index("media_folder_parent_idx").on(table.parentId),
  ]
)

/** An uploaded file. The file itself lives in `UPLOADS_DIR/<key>`. */
export const media = pgTable(
  "media",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    /** File name on disk and the last segment of its public URL (`/media/<key>`). */
    key: text("key").notNull().unique(),
    /** Name of the file as it was uploaded, shown in the admin. */
    fileName: text("file_name").notNull(),
    mimeType: text("mime_type").notNull(),
    size: integer("size").notNull(),
    width: integer("width"),
    height: integer("height"),
    alt: text("alt").notNull().default(""),
    folderId: uuid("folder_id").references(() => mediaFolder.id, {
      onDelete: "set null",
    }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [index("media_folder_idx").on(table.folderId)]
)

/** A reusable tag that can be assigned to any number of media files. */
export const mediaTag = pgTable("media_tag", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull().unique(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
})

/** Many-to-many link between media files and tags. */
export const mediaTagLink = pgTable(
  "media_tag_link",
  {
    mediaId: uuid("media_id")
      .notNull()
      .references(() => media.id, { onDelete: "cascade" }),
    tagId: uuid("tag_id")
      .notNull()
      .references(() => mediaTag.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    primaryKey({ columns: [table.mediaId, table.tagId] }),
    index("media_tag_link_tag_idx").on(table.tagId),
  ]
)

/**
 * Where a media file is referenced. Rows are rewritten every time the owning
 * record is saved, so `label` and `href` stay in sync with it. A file with
 * usages cannot be deleted (`restrict`).
 */
export const mediaUsage = pgTable(
  "media_usage",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    mediaId: uuid("media_id")
      .notNull()
      .references(() => media.id, { onDelete: "restrict" }),
    /** Kind of record, e.g. "profile" or "post". */
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id").notNull(),
    /** Field on the record, e.g. "avatar" or "content.en". */
    field: text("field").notNull(),
    /** Human-readable name of the record, e.g. the post title. */
    label: text("label").notNull(),
    /** Admin URL of the record. */
    href: text("href").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    uniqueIndex("media_usage_unique_idx").on(
      table.mediaId,
      table.entityType,
      table.entityId,
      table.field
    ),
    index("media_usage_entity_idx").on(table.entityType, table.entityId),
  ]
)

export type Media = typeof media.$inferSelect
export type MediaUsage = typeof mediaUsage.$inferSelect
export type MediaFolder = typeof mediaFolder.$inferSelect
export type MediaTag = typeof mediaTag.$inferSelect
