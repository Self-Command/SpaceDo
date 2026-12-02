"use client"

import { useCallback, useEffect, useMemo, useState } from "react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Skeleton } from "@/components/ui/skeleton"

import {
  listMediaAction,
  listMediaFoldersAction,
  listMediaTagsAction,
} from "../actions"
import { useMediaUpload } from "../hooks/use-media-upload"
import { MEDIA_ACCEPT, type MediaKind } from "../lib/constants"
import { ALL_MEDIA, UNFILED_MEDIA } from "../lib/view"
import type { MediaFolderItem, MediaItem, MediaTagItem } from "../types"
import {
  MediaDropzone,
  MediaGrid,
  MediaToolbar,
  MediaUploadButton,
  useMediaFilters,
  type MediaFilter,
} from "./media-browser"

type MediaPickerProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSelect: (item: MediaItem) => void
  /** Restrict the choice to one kind of file. */
  kind?: MediaKind
  title?: string
  description?: string
}

/**
 * Chooses a file from the media library. New files can be uploaded from here
 * too; they land in the library and are preselected.
 */
export function MediaPicker({
  open,
  onOpenChange,
  onSelect,
  kind,
  title,
  description,
}: MediaPickerProps) {
  const t = useTranslations("admin")

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[min(90svh,48rem)] flex-col gap-0 p-0 sm:max-w-4xl">
        <DialogHeader className="border-b border-line p-4">
          <DialogTitle>{title ?? t("media.chooseTitle")}</DialogTitle>
          <DialogDescription>
            {description ?? t("media.chooseDescription")}
          </DialogDescription>
        </DialogHeader>
        {open && (
          <MediaPickerBody
            kind={kind}
            onCancel={() => onOpenChange(false)}
            onSelect={(item) => {
              onSelect(item)
              onOpenChange(false)
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}

function MediaPickerBody({
  kind,
  onCancel,
  onSelect,
}: {
  kind?: MediaKind
  onCancel: () => void
  onSelect: (item: MediaItem) => void
}) {
  const t = useTranslations("admin")
  const [items, setItems] = useState<MediaItem[] | null>(null)
  const [folders, setFolders] = useState<MediaFolderItem[]>([])
  const [tags, setTags] = useState<MediaTagItem[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    Promise.all([
      listMediaAction(),
      listMediaFoldersAction(),
      listMediaTagsAction(),
    ]).then(([nextItems, nextFolders, nextTags]) => {
      if (!active) return
      setItems(nextItems)
      setFolders(nextFolders)
      setTags(nextTags)
    })
    return () => {
      active = false
    }
  }, [])

  const allowed = useMemo(
    () => (items ?? []).filter((item) => !kind || item.kind === kind),
    [items, kind]
  )

  const filters: MediaFilter[] = kind ? ["all"] : ["all", "image", "document"]
  const {
    filter,
    setFilter,
    query,
    setQuery,
    folderId,
    setFolderId,
    tagId,
    setTagId,
    visible,
  } = useMediaFilters(allowed, "all", folders)

  const onUploaded = useCallback((uploaded: MediaItem[]) => {
    setItems((current) => [...uploaded, ...(current ?? [])])
    setSelectedId(uploaded[0]?.id ?? null)
  }, [])
  const { upload, isUploading } = useMediaUpload({
    onUploaded,
    folderId:
      folderId === ALL_MEDIA || folderId === UNFILED_MEDIA ? null : folderId,
  })

  const accept =
    kind === "image"
      ? MEDIA_ACCEPT.split(",")
          .filter((type) => type.startsWith("image/"))
          .join(",")
      : MEDIA_ACCEPT

  const selected = allowed.find((item) => item.id === selectedId)

  return (
    <>
      <MediaDropzone
        onFiles={upload}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4"
      >
        <MediaToolbar
          query={query}
          onQueryChange={setQuery}
          filter={filter}
          onFilterChange={setFilter}
          filters={filters}
          folders={folders}
          folderId={folderId}
          onFolderChange={setFolderId}
          tags={tags}
          tagId={tagId}
          onTagChange={setTagId}
        >
          <MediaUploadButton
            onFiles={upload}
            isUploading={isUploading}
            accept={accept}
          />
        </MediaToolbar>

        {items === null ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }, (_, index) => (
              <Skeleton key={index} className="aspect-square rounded-xl" />
            ))}
          </div>
        ) : (
          <MediaGrid
            items={visible}
            className="lg:grid-cols-4 xl:grid-cols-4"
            selectedIds={new Set(selectedId ? [selectedId] : [])}
            onItemClick={(item) =>
              setSelectedId((current) => (current === item.id ? null : item.id))
            }
          />
        )}
      </MediaDropzone>

      <DialogFooter className="m-0 items-center rounded-b-xl border-t border-line p-4">
        <p className="mr-auto hidden truncate text-sm text-muted-foreground sm:block">
          {selected ? selected.fileName : t("media.noFileSelected")}
        </p>
        <Button variant="outline" onClick={onCancel}>
          {t("common.cancel")}
        </Button>
        <Button
          disabled={!selected}
          onClick={() => selected && onSelect(selected)}
        >
          {t("media.select")}
        </Button>
      </DialogFooter>
    </>
  )
}
