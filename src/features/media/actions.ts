"use server"

import { revalidatePath } from "next/cache"
import { z } from "zod"

import { requireAdmin } from "@/features/admin/lib/session"

import {
  bulkDeleteMedia,
  createMediaFolder,
  createMediaTag,
  deleteMedia,
  deleteMediaFolder,
  deleteMediaTag,
  getMediaUsages,
  listMedia,
  listMediaFolders,
  listMediaTags,
  MediaError,
  moveMedia,
  setMediaTags,
  updateMediaAlt,
  updateMediaFolder,
} from "./data/media"
import type {
  MediaFolderItem,
  MediaItem,
  MediaMutationResult,
  MediaTagItem,
  MediaUsageItem,
} from "./types"

export type ActionResult = { ok: true } | { ok: false; error: string }
export type { MediaMutationResult } from "./types"

const idSchema = z.uuid()
const idsSchema = z.array(idSchema).min(1).max(500)
const folderNameSchema = z.string().trim().min(1).max(80)
const tagNameSchema = z.string().trim().min(1).max(50)
const folderInputSchema = z.object({
  name: folderNameSchema,
  parentId: idSchema.nullable().optional(),
})
const folderUpdateSchema = z
  .object({
    id: idSchema,
    name: folderNameSchema.optional(),
    parentId: idSchema.nullable().optional(),
  })
  .refine((value) => value.name !== undefined || value.parentId !== undefined, {
    message: "Nothing to update.",
  })

export async function listMediaAction(): Promise<MediaItem[]> {
  await requireAdmin()
  return listMedia()
}

export async function listMediaFoldersAction(): Promise<MediaFolderItem[]> {
  await requireAdmin()
  return listMediaFolders()
}

export async function listMediaTagsAction(): Promise<MediaTagItem[]> {
  await requireAdmin()
  return listMediaTags()
}

export async function getMediaUsagesAction(
  id: string
): Promise<MediaUsageItem[]> {
  await requireAdmin()
  return getMediaUsages(idSchema.parse(id))
}

export async function updateMediaAltAction(
  id: string,
  alt: string
): Promise<ActionResult> {
  await requireAdmin()

  const parsed = z
    .object({ id: idSchema, alt: z.string().max(500) })
    .safeParse({ id, alt })

  if (!parsed.success) {
    return { ok: false, error: "Alt text must be 500 characters or fewer." }
  }

  try {
    await updateMediaAlt(parsed.data.id, parsed.data.alt)
  } catch (error) {
    return mediaErrorResult(error)
  }
  revalidatePath("/console/media")

  return { ok: true }
}

export async function createMediaFolderAction(
  input: z.input<typeof folderInputSchema>
): Promise<MediaMutationResult<MediaFolderItem>> {
  await requireAdmin()
  const parsed = folderInputSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: "Invalid folder." }

  try {
    const folder = await createMediaFolder(parsed.data)
    revalidatePath("/console/media")
    return { ok: true, data: folder }
  } catch (error) {
    return mediaErrorResult(error)
  }
}

export async function updateMediaFolderAction(
  input: z.input<typeof folderUpdateSchema>
): Promise<MediaMutationResult<MediaFolderItem>> {
  await requireAdmin()
  const parsed = folderUpdateSchema.safeParse(input)
  if (!parsed.success) return { ok: false, error: "Invalid folder." }

  try {
    const folder = await updateMediaFolder(parsed.data)
    revalidatePath("/console/media")
    return { ok: true, data: folder }
  } catch (error) {
    return mediaErrorResult(error)
  }
}

export async function deleteMediaFolderAction(
  id: string
): Promise<ActionResult> {
  await requireAdmin()
  const parsed = idSchema.safeParse(id)
  if (!parsed.success) return { ok: false, error: "Invalid folder." }

  try {
    await deleteMediaFolder(parsed.data)
    revalidatePath("/console/media")
    return { ok: true }
  } catch (error) {
    return mediaErrorResult(error)
  }
}

export async function createMediaTagAction(
  name: string
): Promise<MediaMutationResult<MediaTagItem>> {
  await requireAdmin()
  const parsed = tagNameSchema.safeParse(name)
  if (!parsed.success) return { ok: false, error: "Invalid tag." }

  try {
    const tag = await createMediaTag(parsed.data)
    revalidatePath("/console/media")
    return { ok: true, data: tag }
  } catch (error) {
    return mediaErrorResult(error)
  }
}

export async function deleteMediaTagAction(id: string): Promise<ActionResult> {
  await requireAdmin()
  const parsed = idSchema.safeParse(id)
  if (!parsed.success) return { ok: false, error: "Invalid tag." }

  try {
    await deleteMediaTag(parsed.data)
    revalidatePath("/console/media")
    return { ok: true }
  } catch (error) {
    return mediaErrorResult(error)
  }
}

export async function moveMediaAction(
  ids: string[],
  folderId: string | null
): Promise<ActionResult> {
  await requireAdmin()
  const parsedIds = idsSchema.safeParse(ids)
  const parsedFolder = idSchema.nullable().safeParse(folderId)
  if (!parsedIds.success || !parsedFolder.success) {
    return { ok: false, error: "Invalid media selection." }
  }

  try {
    await moveMedia(parsedIds.data, parsedFolder.data)
    revalidatePath("/console/media")
    return { ok: true }
  } catch (error) {
    return mediaErrorResult(error)
  }
}

export async function setMediaTagsAction(
  ids: string[],
  tagIds: string[]
): Promise<ActionResult> {
  await requireAdmin()
  const parsedIds = idsSchema.safeParse(ids)
  const parsedTags = z.array(idSchema).max(100).safeParse(tagIds)
  if (!parsedIds.success || !parsedTags.success) {
    return { ok: false, error: "Invalid media selection." }
  }

  try {
    await setMediaTags(parsedIds.data, parsedTags.data)
    revalidatePath("/console/media")
    return { ok: true }
  } catch (error) {
    return mediaErrorResult(error)
  }
}

export async function bulkDeleteMediaAction(ids: string[]): Promise<
  | {
      ok: true
      deleted: number
      blocked: { id: string; fileName: string; usageCount: number }[]
    }
  | { ok: false; error: string }
> {
  await requireAdmin()
  const parsed = idsSchema.safeParse(ids)
  if (!parsed.success) return { ok: false, error: "Invalid media selection." }

  const result = await bulkDeleteMedia(parsed.data)
  revalidatePath("/console/media")
  return result
}

export async function deleteMediaAction(id: string): Promise<ActionResult> {
  await requireAdmin()

  try {
    await deleteMedia(idSchema.parse(id))
  } catch (error) {
    if (error instanceof MediaError) {
      return { ok: false, error: error.message }
    }
    throw error
  }

  revalidatePath("/console/media")

  return { ok: true }
}

function mediaErrorResult<T = never>(error: unknown): MediaMutationResult<T> {
  if (error instanceof MediaError) {
    return { ok: false, error: error.message }
  }
  throw error
}
