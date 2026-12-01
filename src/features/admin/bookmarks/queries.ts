import "server-only"

import { getDb, schema } from "@/db"
import { asc, eq } from "drizzle-orm"

import { getMediaItemsByIds } from "@/features/media/data/media"

export async function getBookmarksForAdmin() {
  const rows = await getDb()
    .select({ bookmark: schema.bookmark, category: schema.bookmarkCategory })
    .from(schema.bookmark)
    .innerJoin(
      schema.bookmarkCategory,
      eq(schema.bookmark.categoryId, schema.bookmarkCategory.id)
    )
    .orderBy(asc(schema.bookmark.sortOrder))
  const media = await getMediaItemsByIds(
    rows.map((row) => row.bookmark.iconMediaId)
  )
  return rows.map(({ bookmark, category }) => ({
    ...bookmark,
    icon: bookmark.iconMediaId
      ? (media.get(bookmark.iconMediaId) ?? null)
      : null,
    category,
  }))
}

export async function getBookmarkCategoriesForAdmin() {
  return getDb()
    .select()
    .from(schema.bookmarkCategory)
    .orderBy(asc(schema.bookmarkCategory.sortOrder))
}
