import "server-only"

import { getDb, schema } from "@/db"
import { and, count, desc, eq, inArray } from "drizzle-orm"
import sharp from "sharp"

import {
  getMediaKind,
  isAllowedMimeType,
  MEDIA_MAX_SIZE,
} from "../lib/constants"
import { resolveMediaProvider } from "../lib/provider"
import { extractMediaKeys } from "../lib/references"
import { createMediaKey, deleteMediaFile, writeMediaFile } from "../lib/storage"
import {
  deleteStrapiFile,
  fetchStrapiFileSnapshot,
  isStrapiMediaConfigured,
  resolveStrapiAssetUrl,
  updateStrapiAlt,
  uploadStrapiFile,
  type StrapiFile,
} from "../lib/strapi"
import type { MediaItem, MediaUsageItem } from "../types"

const { media, mediaUsage } = schema

export class MediaError extends Error {}

function toMediaItem(
  row: typeof media.$inferSelect,
  usageCount: number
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
    provider: resolveMediaProvider(row.provider),
    externalId: row.externalId,
    externalUrl: row.externalUrl,
    folderId: row.folderId,
    folderPath: row.folderPath,
    createdAt: row.createdAt.toISOString(),
    usageCount,
  }
}

export async function listMedia(): Promise<MediaItem[]> {
  const db = getDb()

  const rows = await db
    .select({ media, usageCount: count(mediaUsage.id) })
    .from(media)
    .leftJoin(mediaUsage, eq(mediaUsage.mediaId, media.id))
    .groupBy(media.id)
    .orderBy(desc(media.createdAt))

  return rows.map((row) => toMediaItem(row.media, row.usageCount))
}

/** Media records by id, for showing picked files in admin forms. */
export async function getMediaItemsByIds(
  ids: (string | null | undefined)[]
): Promise<Map<string, MediaItem>> {
  const unique = [...new Set(ids.filter((id): id is string => Boolean(id)))]
  if (unique.length === 0) return new Map()

  const rows = await getDb()
    .select({ media, usageCount: count(mediaUsage.id) })
    .from(media)
    .leftJoin(mediaUsage, eq(mediaUsage.mediaId, media.id))
    .where(inArray(media.id, unique))
    .groupBy(media.id)

  return new Map(
    rows.map((row) => [row.media.id, toMediaItem(row.media, row.usageCount)])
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

export async function createMedia(file: File): Promise<MediaItem> {
  if (!isAllowedMimeType(file.type)) {
    throw new MediaError(`${file.name}: file type is not supported.`)
  }

  if (file.size > MEDIA_MAX_SIZE) {
    throw new MediaError(`${file.name}: file is larger than 10 MB.`)
  }

  if (isStrapiMediaConfigured()) {
    try {
      const uploaded = await uploadStrapiFile(file)
      try {
        return await upsertStrapiMedia(uploaded)
      } catch (error) {
        await deleteStrapiFile(uploaded.documentId).catch(() => undefined)
        throw error
      }
    } catch (error) {
      console.warn(
        "[media] Strapi upload failed; falling back to local storage.",
        error
      )
    }
  }

  const data = Buffer.from(await file.arrayBuffer())
  const key = createMediaKey(file.name, file.type)
  const { width, height } = await readImageSize(data, file.type)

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
      })
      .returning()

    return toMediaItem(row, 0)
  } catch (error) {
    await deleteMediaFile(key)
    throw error
  }
}

export async function updateMediaAlt(id: string, alt: string) {
  const [row] = await getDb()
    .select()
    .from(media)
    .where(eq(media.id, id))
    .limit(1)

  if (!row) throw new MediaError("Media file not found.")

  const trimmed = alt.trim()
  if (resolveMediaProvider(row.provider) === "strapi" && row.externalId) {
    try {
      await updateStrapiAlt(row.externalId, trimmed)
    } catch {
      throw new MediaError("Could not update alt text in Strapi.")
    }
  }

  await getDb().update(media).set({ alt: trimmed }).where(eq(media.id, id))
}

export async function deleteMedia(id: string) {
  const db = getDb()

  const [row] = await db.select().from(media).where(eq(media.id, id)).limit(1)
  if (!row) return

  const [usage] = await db
    .select({ value: count() })
    .from(mediaUsage)
    .where(eq(mediaUsage.mediaId, id))

  if (usage.value > 0) {
    throw new MediaError(
      "This file is in use. Remove it from those places first."
    )
  }

  if (resolveMediaProvider(row.provider) === "strapi" && row.externalId) {
    try {
      await deleteStrapiFile(row.externalId)
    } catch {
      throw new MediaError("Could not delete this file from Strapi.")
    }
  }

  const [deleted] = await db.delete(media).where(eq(media.id, id)).returning()

  if (deleted && resolveMediaProvider(row.provider) === "local") {
    await deleteMediaFile(row.key)
  }
}

/* -------------------------------------------------------------------------- */
/* Strapi mirror                                                              */
/* -------------------------------------------------------------------------- */

function strapiKey(file: StrapiFile) {
  const ext =
    file.ext?.replace(/^\./, "") ||
    file.name.match(/\.([A-Za-z0-9]+)$/)?.[1] ||
    "bin"
  return `strapi-${file.documentId}.${ext}`
}

export function resolveStrapiMirrorKey(
  file: StrapiFile,
  existingKey?: string | null
) {
  return existingKey || strapiKey(file)
}

export async function upsertStrapiMedia(
  file: StrapiFile,
  existingMediaId?: string
): Promise<MediaItem> {
  const db = getDb()
  const externalUrl = resolveStrapiAssetUrl(file)

  return db.transaction(async (tx) => {
    const [existingTarget] = existingMediaId
      ? await tx
          .select()
          .from(media)
          .where(eq(media.id, existingMediaId))
          .limit(1)
      : []
    if (existingMediaId && !existingTarget) {
      throw new MediaError("Media file not found.")
    }

    const [byExternalId] = await tx
      .select()
      .from(media)
      .where(
        and(eq(media.provider, "strapi"), eq(media.externalId, file.documentId))
      )
      .limit(1)

    let targetId = byExternalId?.id ?? existingMediaId

    if (
      byExternalId &&
      existingMediaId &&
      byExternalId.id !== existingMediaId
    ) {
      const [duplicateUsage] = await tx
        .select({ value: count() })
        .from(mediaUsage)
        .where(eq(mediaUsage.mediaId, byExternalId.id))

      if (duplicateUsage.value > 0) {
        throw new MediaError(
          "This Strapi file is already referenced by another media row."
        )
      }
      await tx.delete(media).where(eq(media.id, byExternalId.id))
      targetId = existingMediaId
    }

    const key = resolveStrapiMirrorKey(
      file,
      existingTarget?.key ?? byExternalId?.key
    )
    const values = {
      key,
      fileName: file.name,
      mimeType: file.mime,
      size: file.size,
      width: file.width,
      height: file.height,
      alt: file.alternativeText,
      provider: "strapi" as const,
      externalId: file.documentId,
      externalUrl,
      folderId: file.folderId,
      folderPath: file.folderPath,
      updatedAt: new Date(),
    }

    const [row] = targetId
      ? await tx
          .update(media)
          .set(values)
          .where(eq(media.id, targetId))
          .returning()
      : await tx
          .insert(media)
          .values(values)
          .onConflictDoUpdate({
            target: [media.provider, media.externalId],
            set: values,
          })
          .returning()

    if (!row) throw new MediaError("Could not mirror the Strapi file.")

    const [usage] = await tx
      .select({ value: count() })
      .from(mediaUsage)
      .where(eq(mediaUsage.mediaId, row.id))

    return toMediaItem(row, usage.value)
  })
}

export async function deleteStrapiMirror(documentId: string) {
  const db = getDb()
  const [row] = await db
    .select()
    .from(media)
    .where(and(eq(media.provider, "strapi"), eq(media.externalId, documentId)))
    .limit(1)

  if (!row) return

  const [usage] = await db
    .select({ value: count() })
    .from(mediaUsage)
    .where(eq(mediaUsage.mediaId, row.id))

  if (usage.value > 0) {
    throw new MediaError("This file is still referenced by site content.")
  }

  await db.delete(media).where(eq(media.id, row.id))
}

export async function getStrapiMirrorUsage(documentId: string) {
  const db = getDb()
  const [row] = await db
    .select({ mediaId: media.id })
    .from(media)
    .where(and(eq(media.provider, "strapi"), eq(media.externalId, documentId)))
    .limit(1)

  if (!row) return { exists: false, usageCount: 0 }

  const [usage] = await db
    .select({ value: count() })
    .from(mediaUsage)
    .where(eq(mediaUsage.mediaId, row.mediaId))

  return { exists: true, usageCount: usage.value }
}

let lastStrapiSync = 0
let strapiSyncPromise: Promise<void> | null = null

export async function reconcileStrapiMedia(force = false) {
  if (!isStrapiMediaConfigured()) return
  if (!force && Date.now() - lastStrapiSync < 60_000) return
  if (strapiSyncPromise) return strapiSyncPromise

  strapiSyncPromise = (async () => {
    const startedAt = new Date()
    const { files, authoritative } = await fetchStrapiFileSnapshot()
    for (const file of files) {
      await upsertStrapiMedia(file)
    }

    if (!authoritative) {
      lastStrapiSync = Date.now()
      return
    }

    const remoteIds = new Set(files.map((file) => file.documentId))
    const localRows = await getDb()
      .select({
        id: media.id,
        externalId: media.externalId,
        updatedAt: media.updatedAt,
        usageCount: count(mediaUsage.id),
      })
      .from(media)
      .leftJoin(mediaUsage, eq(mediaUsage.mediaId, media.id))
      .where(eq(media.provider, "strapi"))
      .groupBy(media.id)

    for (const row of localRows) {
      if (
        row.externalId &&
        !remoteIds.has(row.externalId) &&
        row.usageCount === 0 &&
        row.updatedAt.getTime() < startedAt.getTime()
      ) {
        await getDb().delete(media).where(eq(media.id, row.id))
      }
    }

    lastStrapiSync = Date.now()
  })().finally(() => {
    strapiSyncPromise = null
  })

  return strapiSyncPromise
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
