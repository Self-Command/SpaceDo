"use client"

import { useCallback, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { ExternalLinkIcon, RefreshCwIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"

import { syncMediaAction } from "../actions"
import { useMediaUpload } from "../hooks/use-media-upload"
import type { MediaItem } from "../types"
import {
  MediaDropzone,
  MediaGrid,
  MediaToolbar,
  MediaUploadButton,
  useMediaFilters,
} from "./media-browser"
import { MediaDetailsSheet } from "./media-details-sheet"

/** The admin media page: browse, upload, inspect and delete files. */
export function MediaLibrary({
  items,
  advancedUrl,
}: {
  items: MediaItem[]
  advancedUrl: string | null
}) {
  const t = useTranslations("admin")
  const router = useRouter()
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [isSyncing, startSync] = useTransition()
  const {
    filter,
    setFilter,
    query,
    setQuery,
    folders,
    folderId,
    setFolderId,
    visible,
  } = useMediaFilters(items, "all")

  const refresh = useCallback(() => router.refresh(), [router])
  const { upload, isUploading } = useMediaUpload({ onUploaded: refresh })

  // Derived from the latest server data so edits show up after refresh.
  const selected = items.find((item) => item.id === selectedId) ?? null

  return (
    <MediaDropzone onFiles={upload} className="flex flex-col gap-4">
      <MediaToolbar
        query={query}
        onQueryChange={setQuery}
        filter={filter}
        onFilterChange={setFilter}
        filters={["all", "image", "document", "unused"]}
        folders={folders}
        folderId={folderId}
        onFolderChange={setFolderId}
      >
        {advancedUrl && (
          <Button
            variant="outline"
            size="sm"
            nativeButton={false}
            render={
              <a href={advancedUrl} target="_blank" rel="noopener noreferrer" />
            }
          >
            <ExternalLinkIcon />
            {t("media.openLibrary")}
          </Button>
        )}
        <Button
          variant="outline"
          size="sm"
          disabled={isSyncing}
          onClick={() =>
            startSync(async () => {
              try {
                await syncMediaAction()
                refresh()
              } catch {
                toast.add({
                  type: "error",
                  title: t("media.syncFailed"),
                })
              }
            })
          }
        >
          <RefreshCwIcon className={isSyncing ? "animate-spin" : undefined} />
          {t("media.sync")}
        </Button>
        <MediaUploadButton onFiles={upload} isUploading={isUploading} />
      </MediaToolbar>

      <MediaGrid
        items={visible}
        onItemClick={(item) => setSelectedId(item.id)}
        emptyAction={
          items.length === 0 ? (
            <MediaUploadButton
              onFiles={upload}
              isUploading={isUploading}
              size="default"
            />
          ) : undefined
        }
      />

      <MediaDetailsSheet
        item={selected}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null)
        }}
        onChanged={refresh}
      />
    </MediaDropzone>
  )
}
