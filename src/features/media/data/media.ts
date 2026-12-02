import "server-only"

import { getDb, schema } from "@/db"
import { and, count, desc, eq, inArray, isNull } from "drizzle-orm"
import sharp from "sharp"

import {
  getMediaKind,
  isAllowedMimeType,
  MEDIA_MAX_SIZE,
} from "../lib/constants"
import { wouldCreateFolderCycle } from "../lib/folders"
import { extractMediaKeys } from "../lib/references"
import { createMediaKey, deleteMediaFile, writeMediaFile } from "../lib/storage"
import type {
  MediaFolderItem,
  MediaItem,
  MediaTagItem,
  MediaUsageItem,
} from "../types"

const { media, mediaFolder, mediaTag, mediaTagLink, mediaUsage } = schema

export class MediaError extends Error {}

function toMediaItem(
  row: typeof media.$inferSelect,
  usageCount: number,
  folderName: string | null,
  tags: MediaTagItem[]
): MediaItem {
  return {
    id: row.id,
    key: row.key,
    fileName: row.fileName,
    mimeType: row.mimeType,
    kind: getMediaKind(row.mimeType),
    size: row.size,
    width: row.width,
    height: row.height,
    alt: row.alt,
    folderId: row.folderId,
    folderName,
    tags,
    createdAt: row.createdAt.toISOString(),
    usageCount,
  }
}

async function getTagsByMediaIds(ids: string[]) {
  if (ids.length === 0) return new Map<string, MediaTagItem[]>()

  const rows = await getDb()
    .select({
      mediaId: mediaTagLink.mediaId,
      tagId: mediaTag.id,
      tagName: mediaTag.name,
    })
    .from(mediaTagLink)
    .innerJoin(mediaTag, eq(mediaTag.id, mediaTagLink.tagId))
    .where(inArray(mediaTagLink.mediaId, ids))
    .orderBy(mediaTag.name)

  const result = new Map<string, MediaTagItem[]>()
  for (const row of rows) {
    const tags = result.get(row.mediaId) ?? []
    tags.push({ id: row.tagId, name: row.tagName, mediaCount: 0 })
    result.set(row.mediaId, tags)
  }
  return result
}

export async function listMedia(): Promise<MediaItem[]> {
  const db = getDb()

  const rows = await db
    .select({
      media,
      folderName: mediaFolder.name,
      usageCount: count(mediaUsage.id),
    })
    .from(media)
    .leftJoin(mediaFolder, eq(mediaFolder.id, media.folderId))
    .leftJoin(mediaUsage, eq(mediaUsage.mediaId, media.id))
    .groupBy(media.id, mediaFolder.id, mediaFolder.name)
    .orderBy(desc(media.createdAt))

  const tags = await getTagsByMediaIds(rows.map((row) => row.media.id))
  return rows.map((row) =>
    toMediaItem(
      row.media,
      row.usageCount,
      row.folderName,
      tags.get(row.media.id) ?? []
    )
  )
}

/** Media records by id, for showing picked files in admin forms. */
export async function getMediaItemsByIds(
  ids: (string | null | undefined)[]
): Promise<Map<string, MediaItem>> {
  const unique = [...new Set(ids.filter((id): id is string => Boolean(id)))]
  if (unique.length === 0) return new Map()

  const rows = await getDb()
    .select({
      media,
      folderName: mediaFolder.name,
      usageCount: count(mediaUsage.id),
    })
    .from(media)
    .leftJoin(mediaFolder, eq(mediaFolder.id, media.folderId))
    .leftJoin(mediaUsage, eq(mediaUsage.mediaId, media.id))
    .where(inArray(media.id, unique))
    .groupBy(media.id, mediaFolder.id, mediaFolder.name)

  const tags = await getTagsByMediaIds(rows.map((row) => row.media.id))
  return new Map(
    rows.map((row) => [
      row.media.id,
      toMediaItem(
        row.media,
        row.usageCount,
        row.folderName,
        tags.get(row.media.id) ?? []
      ),
    ])
  )
}

export async function getMediaUsages(
  mediaId: string
): Promise<MediaUsageItem[]> {
  const rows = await getDb()
    .select()
    .from(mediaUsage)
    .where(eq(mediaUsage.mediaId, mediaId))
    .orderBy(mediaUsage.label)

  return rows.map((row) => ({
    entityType: row.entityType,
    entityId: row.entityId,
    field: row.field,
    label: row.label,
    href: row.href,
  }))
}

function normalizeFolderName(value: string) {
  const name = value.trim()
  if (!name) throw new MediaError("Folder name is required.")
  if (name.length > 80) {
    throw new MediaError("Folder names must be 80 characters or fewer.")
  }
  return name
}

async function getMediaFolder(id: string) {
  const [row] = await getDb()
    .select()
    .from(mediaFolder)
    .where(eq(mediaFolder.id, id))
    .limit(1)
  return row ?? null
}

async function assertFolderNameAvailable(
  name: string,
  parentId: string | null,
  excludeId?: string
) {
  const rows = await getDb()
    .select({ id: mediaFolder.id })
    .from(mediaFolder)
    .where(
      and(
        eq(mediaFolder.name, name),
        parentId
          ? eq(mediaFolder.parentId, parentId)
          : isNull(mediaFolder.parentId)
      )
    )
    .limit(1)

  if (rows[0] && rows[0].id !== excludeId) {
    throw new MediaError("A folder with this name already exists.")
  }
}

function toMediaFolderItem(
  row: typeof mediaFolder.$inferSelect,
  mediaCount: number
): MediaFolderItem {
  return {
    id: row.id,
    name: row.name,
    parentId: row.parentId,
    mediaCount,
    createdAt: row.createdAt.toISOString(),
  }
}

export async function listMediaFolders(): Promise<MediaFolderItem[]> {
  const rows = await getDb()
    .select({
      folder: mediaFolder,
      mediaCount: count(media.id),
    })
    .from(mediaFolder)
    .leftJoin(media, eq(media.folderId, mediaFolder.id))
    .groupBy(mediaFolder.id)
    .orderBy(mediaFolder.sortOrder, mediaFolder.name)

  return rows.map((row) => toMediaFolderItem(row.folder, row.mediaCount))
}

export async function createMediaFolder(input: {
  name: string
  parentId?: string | null
}) {
  const name = normalizeFolderName(input.name)
  const parentId = input.parentId ?? null
  if (parentId && !(await getMediaFolder(parentId))) {
    throw new MediaError("Parent folder not found.")
  }
  await assertFolderNameAvailable(name, parentId)

  const [row] = await getDb()
    .insert(mediaFolder)
    .values({ name, parentId })
    .returning()
  return toMediaFolderItem(row, 0)
}

export async function updateMediaFolder(input: {
  id: string
  name?: string
  parentId?: string | null
}) {
  const current = await getMediaFolder(input.id)
  if (!current) throw new MediaError("Folder not found.")

  const nextName =
    input.name === undefined ? current.name : normalizeFolderName(input.name)
  const nextParentId =
    input.parentId === undefined ? current.parentId : input.parentId

  if (nextParentId && !(await getMediaFolder(nextParentId))) {
    throw new MediaError("Parent folder not found.")
  }

  if (nextName !== current.name || nextParentId !== current.parentId) {
    await assertFolderNameAvailable(nextName, nextParentId, input.id)
  }

  if (nextParentId && nextParentId !== current.parentId) {
    const folders = await getDb().select().from(mediaFolder)
    if (wouldCreateFolderCycle(folders, input.id, nextParentId)) {
      throw new MediaError("A folder cannot be moved inside itself.")
    }
  }

  const [row] = await getDb()
    .update(mediaFolder)
    .set({ name: nextName, parentId: nextParentId })
    .where(eq(mediaFolder.id, input.id))
    .returning()
  if (!row) throw new MediaError("Folder not found.")
  return toMediaFolderItem(row, 0)
}

export async function deleteMediaFolder(id: string) {
  const db = getDb()
  const [children] = await db
    .select({ value: count() })
    .from(mediaFolder)
    .where(eq(mediaFolder.parentId, id))
  const [files] = await db
    .select({ value: count() })
    .from(media)
    .where(eq(media.folderId, id))

  if (children.value > 0 || files.value > 0) {
    throw new MediaError("Only empty folders can be deleted.")
  }

  const [row] = await db
    .delete(mediaFolder)
    .where(eq(mediaFolder.id, id))
    .returning()
  if (!row) throw new MediaError("Folder not found.")
}

export async function listMediaTags(): Promise<MediaTagItem[]> {
  const rows = await getDb()
    .select({
      tag: mediaTag,
      mediaCount: count(mediaTagLink.mediaId),
    })
    .from(mediaTag)
    .leftJoin(mediaTagLink, eq(mediaTagLink.tagId, mediaTag.id))
    .groupBy(mediaTag.id)
    .orderBy(mediaTag.name)

  return rows.map((row) => ({
    id: row.tag.id,
    name: row.tag.name,
    mediaCount: row.mediaCount,
  }))
}

export async function createMediaTag(name: string) {
  const value = name.trim()
  if (!value) throw new MediaError("Tag name is required.")
  if (value.length > 50) {
    throw new MediaError("Tag names must be 50 characters or fewer.")
  }

  const [row] = await getDb()
    .insert(mediaTag)
    .values({ name: value })
    .onConflictDoUpdate({ target: mediaTag.name, set: { name: value } })
    .returning()
  return { id: row.id, name: row.name, mediaCount: 0 } satisfies MediaTagItem
}

export async function deleteMediaTag(id: string) {
  const [row] = await getDb()
    .delete(mediaTag)
    .where(eq(mediaTag.id, id))
    .returning()
  if (!row) throw new MediaError("Tag not found.")
}

export async function moveMedia(ids: string[], folderId: string | null) {
  const unique = [...new Set(ids)]
  if (unique.length === 0) return 0
  if (folderId && !(await getMediaFolder(folderId))) {
    throw new MediaError("Folder not found.")
  }

  const rows = await getDb()
    .update(media)
    .set({ folderId })
    .where(inArray(media.id, unique))
    .returning({ id: media.id })
  return rows.length
}

export async function setMediaTags(ids: string[], tagIds: string[]) {
  const mediaIds = [...new Set(ids)]
  const uniqueTagIds = [...new Set(tagIds)]
  if (mediaIds.length === 0) return 0

  const db = getDb()
  if (uniqueTagIds.length > 0) {
    const tags = await db
      .select({ id: mediaTag.id })
      .from(mediaTag)
      .where(inArray(mediaTag.id, uniqueTagIds))
    if (tags.length !== uniqueTagIds.length) {
      throw new MediaError("One or more tags no longer exist.")
    }
  }

  await db.transaction(async (tx) => {
    await tx.delete(mediaTagLink).where(inArray(mediaTagLink.mediaId, mediaIds))
    if (uniqueTagIds.length > 0) {
      await tx
        .insert(mediaTagLink)
        .values(
          mediaIds.flatMap((mediaId) =>
            uniqueTagIds.map((tagId) => ({ mediaId, tagId }))
          )
        )
        .onConflictDoNothing()
    }
  })

  return mediaIds.length
}

export async function bulkDeleteMedia(ids: string[]) {
  const unique = [...new Set(ids)]
  if (unique.length === 0) {
    return { ok: true as const, deleted: 0, blocked: [] }
  }

  const rows = await getDb()
    .select({
      media,
      usageCount: count(mediaUsage.id),
    })
    .from(media)
    .leftJoin(mediaUsage, eq(mediaUsage.mediaId, media.id))
    .where(inArray(media.id, unique))
    .groupBy(media.id)

  const blocked: {
    id: string
    fileName: string
    usageCount: number
  }[] = []
  let deleted = 0

  for (const row of rows) {
    if (row.usageCount > 0) {
      blocked.push({
        id: row.media.id,
        fileName: row.media.fileName,
        usageCount: row.usageCount,
      })
      continue
    }

    const [removed] = await getDb()
      .delete(media)
      .where(eq(media.id, row.media.id))
      .returning({ key: media.key })
    if (removed) {
      await deleteMediaFile(removed.key)
      deleted += 1
    }
  }

  return { ok: true as const, deleted, blocked }
}

async function readImageSize(data: Buffer, mimeType: string) {
  if (getMediaKind(mimeType) !== "image") {
    return { width: null, height: null }
  }

  try {
    const { width, height } = await sharp(data).metadata()
    return { width: width ?? null, height: height ?? null }
  } catch {
    return { width: null, height: null }
  }
}

export async function createMedia(
  file: File,
  folderId?: string | null
): Promise<MediaItem> {
  if (!isAllowedMimeType(file.type)) {
    throw new MediaError(`${file.name}: file type is not supported.`)
  }

  if (file.size > MEDIA_MAX_SIZE) {
    throw new MediaError(`${file.name}: file is larger than 10 MB.`)
  }

  const data = Buffer.from(await file.arrayBuffer())
  const key = createMediaKey(file.name, file.type)
  const { width, height } = await readImageSize(data, file.type)
  const folderName = folderId
    ? ((await getMediaFolder(folderId))?.name ?? null)
    : null

  if (folderId && !folderName) {
    throw new MediaError("The selected media folder no longer exists.")
  }

  await writeMediaFile(key, data)

  try {
    const [row] = await getDb()
      .insert(media)
      .values({
        key,
        fileName: file.name,
        mimeType: file.type,
        size: file.size,
        width,
        height,
        folderId: folderId || null,
      })
      .returning()

    return toMediaItem(row, 0, folderName, [])
  } catch (error) {
    await deleteMediaFile(key)
    throw error
  }
}

export async function updateMediaAlt(id: string, alt: string) {
  await getDb().update(media).set({ alt: alt.trim() }).where(eq(media.id, id))
}

export async function deleteMedia(id: string) {
  const db = getDb()

  const [usage] = await db
    .select({ value: count() })
    .from(mediaUsage)
    .where(eq(mediaUsage.mediaId, id))

  if (usage.value > 0) {
    throw new MediaError(
      "This file is in use. Remove it from those places first."
    )
  }

  const [row] = await db.delete(media).where(eq(media.id, id)).returning()

  if (row) {
    await deleteMediaFile(row.key)
  }
}

/* -------------------------------------------------------------------------- */
/* Usage tracking                                                             */
/* -------------------------------------------------------------------------- */

export type MediaUsageOwner = {
  /** Kind of record, e.g. "profile" or "post". */
  entityType: string
  entityId: string
  /** Shown in the media library, e.g. the post title. */
  label: string
  /** Admin URL of the record. */
  href: string
}

/**
 * Per-field references held by a record: a media id, a list of ids, or
 * Markdown text whose `/media/<key>` URLs are extracted.
 */
export type MediaUsageFields = Record<
  string,
  | { mediaId: string | null | undefined }
  | { mediaIds: string[] }
  | { markdown: string | null | undefined }
>

/**
 * Replaces every usage row of a record with the references it holds now.
 * Call it whenever the record is saved.
 */
export async function syncMediaUsage(
  owner: MediaUsageOwner,
  fields: MediaUsageFields
) {
  const db = getDb()

  const keysByField = new Map<string, string[]>()
  const idsByField = new Map<string, string[]>()

  for (const [field, value] of Object.entries(fields)) {
    if ("mediaId" in value) {
      idsByField.set(field, value.mediaId ? [value.mediaId] : [])
    } else if ("mediaIds" in value) {
      idsByField.set(field, value.mediaIds)
    } else {
      keysByField.set(field, extractMediaKeys(value.markdown ?? ""))
    }
  }

  const allKeys = [...new Set([...keysByField.values()].flat())]
  const keyRows = allKeys.length
    ? await db
        .select({ id: media.id, key: media.key })
        .from(media)
        .where(inArray(media.key, allKeys))
    : []
  const idByKey = new Map(keyRows.map((row) => [row.key, row.id]))

  for (const [field, keys] of keysByField) {
    idsByField.set(
      field,
      keys.flatMap((key) => idByKey.get(key) ?? [])
    )
  }

  const rows = [...idsByField].flatMap(([field, ids]) =>
    [...new Set(ids)].map((mediaId) => ({ ...owner, field, mediaId }))
  )

  await db.transaction(async (tx) => {
    await clearUsage(tx, owner.entityType, owner.entityId)
    if (rows.length > 0) {
      await tx.insert(mediaUsage).values(rows).onConflictDoNothing()
    }
  })
}

/** Call when a record is deleted so its files can be removed again. */
export async function clearMediaUsage(entityType: string, entityId: string) {
  await clearUsage(getDb(), entityType, entityId)
}

function clearUsage(
  db: Pick<ReturnType<typeof getDb>, "delete">,
  entityType: string,
  entityId: string
) {
  return db
    .delete(mediaUsage)
    .where(
      and(
        eq(mediaUsage.entityType, entityType),
        eq(mediaUsage.entityId, entityId)
      )
    )
}
