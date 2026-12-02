import type { MediaKind } from "./lib/constants"

export type MediaTagItem = {
  id: string
  name: string
  mediaCount: number
}

export type MediaFolderItem = {
  id: string
  name: string
  parentId: string | null
  mediaCount: number
  createdAt: string
}

/** Serializable media record passed to client components. */
export type MediaItem = {
  id: string
  key: string
  fileName: string
  mimeType: string
  kind: MediaKind
  size: number
  width: number | null
  height: number | null
  alt: string
  folderId: string | null
  folderName: string | null
  tags: MediaTagItem[]
  /** ISO date string. */
  createdAt: string
  usageCount: number
}

export type MediaUsageItem = {
  entityType: string
  entityId: string
  field: string
  label: string
  href: string
}

export type UploadMediaResponse = {
  items: MediaItem[]
  errors: string[]
}

export type MediaMutationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string }
