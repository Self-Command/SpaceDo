"use client"

import { useCallback, useMemo, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import {
  CheckSquareIcon,
  FolderIcon,
  FolderInputIcon,
  TagsIcon,
  Trash2Icon,
  XIcon,
} from "lucide-react"
import { useTranslations } from "next-intl"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"

import {
  bulkDeleteMediaAction,
  createMediaTagAction,
  deleteMediaTagAction,
  listMediaFoldersAction,
  listMediaTagsAction,
  moveMediaAction,
  setMediaTagsAction,
} from "../actions"
import { useMediaUpload } from "../hooks/use-media-upload"
import { ALL_MEDIA, UNFILED_MEDIA } from "../lib/view"
import type { MediaFolderItem, MediaItem, MediaTagItem } from "../types"
import {
  MediaDropzone,
  MediaGrid,
  MediaToolbar,
  MediaUploadButton,
  useMediaFilters,
} from "./media-browser"
import { MediaDetailsSheet } from "./media-details-sheet"
import { MediaFolderSidebar } from "./media-folder-sidebar"

/** The admin media page: folders, tags, bulk actions, upload and details. */
export function MediaLibrary({
  items,
  initialFolders,
  initialTags,
}: {
  items: MediaItem[]
  initialFolders: MediaFolderItem[]
  initialTags: MediaTagItem[]
}) {
  const t = useTranslations("admin")
  const router = useRouter()
  const [folders, setFolders] = useState(initialFolders)
  const [tags, setTags] = useState(initialTags)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set())
  const [tagDialogOpen, setTagDialogOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [isBulkPending, startBulk] = useTransition()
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
  } = useMediaFilters(items, "all", folders)

  const loadMeta = useCallback(async () => {
    const [nextFolders, nextTags] = await Promise.all([
      listMediaFoldersAction(),
      listMediaTagsAction(),
    ])
    setFolders(nextFolders)
    setTags(nextTags)
  }, [])

  const refresh = useCallback(() => {
    router.refresh()
    void loadMeta().catch(() => undefined)
  }, [loadMeta, router])

  const uploadFolderId =
    folderId === ALL_MEDIA || folderId === UNFILED_MEDIA ? null : folderId
  const { upload, isUploading } = useMediaUpload({
    onUploaded: refresh,
    folderId: uploadFolderId,
  })

  const selected = items.find((item) => item.id === selectedId) ?? null
  const selectedItems = useMemo(
    () => items.filter((item) => selectedIds.has(item.id)),
    [items, selectedIds]
  )
  const allVisibleSelected =
    visible.length > 0 && visible.every((item) => selectedIds.has(item.id))

  const changeFolder = (value: string) => {
    setFolderId(value)
    setSelectedIds(new Set())
  }

  const changeFilter = (value: typeof filter) => {
    setFilter(value)
    setSelectedIds(new Set())
  }

  const changeQuery = (value: string) => {
    setQuery(value)
    setSelectedIds(new Set())
  }

  const changeTag = (value: string | null) => {
    setTagId(value)
    setSelectedIds(new Set())
  }

  const toggleSelection = (item: MediaItem) => {
    setSelectedIds((current) => {
      const next = new Set(current)
      if (next.has(item.id)) next.delete(item.id)
      else next.add(item.id)
      return next
    })
  }

  const toggleAllVisible = () => {
    setSelectedIds((current) => {
      const next = new Set(current)
      if (allVisibleSelected) {
        visible.forEach((item) => next.delete(item.id))
      } else {
        visible.forEach((item) => next.add(item.id))
      }
      return next
    })
  }

  const moveSelected = (nextFolderId: string | null) => {
    startBulk(async () => {
      const result = await moveMediaAction([...selectedIds], nextFolderId)
      if (result.ok) {
        toast.add({ type: "success", title: t("media.moved") })
        setSelectedIds(new Set())
        refresh()
      } else {
        toast.add({ type: "error", title: result.error })
      }
    })
  }

  const applyTags = (tagIds: string[]) => {
    if (tagIds.length === 0) return
    startBulk(async () => {
      const results = await Promise.all(
        selectedItems.map((item) =>
          setMediaTagsAction(
            [item.id],
            [...new Set([...item.tags.map((tag) => tag.id), ...tagIds])]
          )
        )
      )
      const failed = results.find((result) => !result.ok)
      if (failed && !failed.ok) {
        toast.add({ type: "error", title: failed.error })
        return
      }
      toast.add({ type: "success", title: t("media.tagsUpdated") })
      setTagDialogOpen(false)
      setSelectedIds(new Set())
      refresh()
    })
  }

  const createTag = async (name: string) => {
    const result = await createMediaTagAction(name)
    if (!result.ok) {
      toast.add({ type: "error", title: result.error })
      return null
    }
    setTags((current) => {
      if (current.some((tag) => tag.id === result.data.id)) return current
      return [...current, result.data].sort((a, b) =>
        a.name.localeCompare(b.name)
      )
    })
    return result.data
  }

  const deleteTag = async (id: string) => {
    const result = await deleteMediaTagAction(id)
    if (!result.ok) {
      toast.add({ type: "error", title: result.error })
      return false
    }
    setTags((current) => current.filter((tag) => tag.id !== id))
    toast.add({ type: "success", title: t("media.tagDeleted") })
    return true
  }

  const deleteSelected = () => {
    startBulk(async () => {
      const result = await bulkDeleteMediaAction([...selectedIds])
      if (!result.ok) {
        toast.add({ type: "error", title: result.error })
        return
      }

      const blocked = result.blocked
      toast.add({
        type: blocked.length > 0 ? "error" : "success",
        title: t("media.deletedCount", { count: result.deleted }),
        ...(blocked.length > 0
          ? {
              description: t("media.blockedDeleteDescription", {
                count: blocked.length,
                files: blocked.map((item) => item.fileName).join(", "),
              }),
            }
          : {}),
      })
      setDeleteOpen(false)
      setSelectedIds(new Set())
      refresh()
    })
  }

  return (
    <MediaDropzone onFiles={upload} className="flex flex-col gap-4">
      <div className="grid gap-5 lg:grid-cols-[14rem_minmax(0,1fr)] lg:items-start">
        <MediaFolderSidebar
          folders={folders}
          items={items}
          selected={folderId}
          onSelect={changeFolder}
          onChanged={refresh}
        />

        <div className="flex min-w-0 flex-col gap-4">
          <MediaToolbar
            query={query}
            onQueryChange={changeQuery}
            filter={filter}
            onFilterChange={changeFilter}
            filters={["all", "image", "document", "unused"]}
            tags={tags}
            tagId={tagId}
            onTagChange={changeTag}
          >
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={toggleAllVisible}
              disabled={visible.length === 0}
            >
              <CheckSquareIcon />
              {allVisibleSelected
                ? t("media.clearVisibleSelection")
                : t("media.selectVisible")}
            </Button>
            <MediaUploadButton onFiles={upload} isUploading={isUploading} />
          </MediaToolbar>

          {selectedIds.size > 0 && (
            <div className="sticky bottom-3 z-20 flex flex-wrap items-center gap-2 rounded-xl border border-line bg-background/95 p-2 shadow-lg backdrop-blur-md">
              <span className="px-1 text-sm font-medium">
                {t("media.selectedCount", { count: selectedIds.size })}
              </span>

              <DropdownMenu>
                <DropdownMenuTrigger
                  render={
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isBulkPending}
                    />
                  }
                >
                  <FolderInputIcon />
                  {t("media.moveToFolder")}
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="start"
                  className="max-h-72 overflow-y-auto"
                >
                  <DropdownMenuLabel>{t("media.folders")}</DropdownMenuLabel>
                  <DropdownMenuItem onClick={() => moveSelected(null)}>
                    <FolderIcon />
                    {t("media.unfiled")}
                  </DropdownMenuItem>
                  {folders.map((folder) => (
                    <DropdownMenuItem
                      key={folder.id}
                      onClick={() => moveSelected(folder.id)}
                    >
                      <FolderIcon />
                      <span className="truncate">{folder.name}</span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isBulkPending}
                onClick={() => setTagDialogOpen(true)}
              >
                <TagsIcon />
                {t("media.addTags")}
              </Button>

              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={isBulkPending}
                onClick={() => setDeleteOpen(true)}
              >
                <Trash2Icon />
                {t("media.deleteSelected")}
              </Button>

              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="ml-auto"
                aria-label={t("media.clearSelection")}
                onClick={() => setSelectedIds(new Set())}
              >
                <XIcon />
              </Button>
            </div>
          )}

          <MediaGrid
            items={visible}
            selectedIds={selectedIds}
            onToggleSelect={toggleSelection}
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
        </div>
      </div>

      <MediaDetailsSheet
        item={selected}
        folders={folders}
        tags={tags}
        onOpenChange={(open) => {
          if (!open) setSelectedId(null)
        }}
        onChanged={refresh}
      />

      <BulkTagDialog
        key={tagDialogOpen ? "open" : "closed"}
        open={tagDialogOpen}
        onOpenChange={setTagDialogOpen}
        tags={tags}
        selectedItems={selectedItems}
        onCreateTag={createTag}
        onDeleteTag={deleteTag}
        onApply={applyTags}
        isPending={isBulkPending}
      />

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("media.deleteSelected")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("media.deleteSelectedDescription", {
                count: selectedIds.size,
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              disabled={isBulkPending}
              onClick={(event) => {
                event.preventDefault()
                deleteSelected()
              }}
            >
              {isBulkPending && <Spinner />}
              {t("common.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </MediaDropzone>
  )
}

function BulkTagDialog({
  open,
  onOpenChange,
  tags,
  selectedItems,
  onCreateTag,
  onDeleteTag,
  onApply,
  isPending,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  tags: MediaTagItem[]
  selectedItems: MediaItem[]
  onCreateTag: (name: string) => Promise<MediaTagItem | null>
  onDeleteTag: (id: string) => Promise<boolean>
  onApply: (tagIds: string[]) => void
  isPending: boolean
}) {
  const t = useTranslations("admin")
  const [checked, setChecked] = useState<Set<string>>(new Set())
  const [draft, setDraft] = useState("")
  const [creating, setCreating] = useState(false)
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const addTag = async () => {
    const name = draft.trim()
    if (!name) return
    setCreating(true)
    const tag = await onCreateTag(name)
    setCreating(false)
    if (!tag) return
    setChecked((current) => new Set(current).add(tag.id))
    setDraft("")
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("media.addTags")}</DialogTitle>
          <DialogDescription>
            {t("media.addTagsDescription", { count: selectedItems.length })}
          </DialogDescription>
        </DialogHeader>

        <div className="flex max-h-64 flex-col gap-1 overflow-y-auto">
          {tags.map((tag) => (
            <div
              key={tag.id}
              className="flex items-center gap-1 rounded-lg pr-1 hover:bg-accent/60"
            >
              <label className="flex min-w-0 flex-1 cursor-pointer items-center gap-3 px-2 py-1.5">
                <Checkbox
                  checked={checked.has(tag.id)}
                  onCheckedChange={(value) =>
                    setChecked((current) => {
                      const next = new Set(current)
                      if (value) next.add(tag.id)
                      else next.delete(tag.id)
                      return next
                    })
                  }
                />
                <span className="min-w-0 flex-1 truncate text-sm">
                  {tag.name}
                </span>
                <span className="font-mono text-xs text-muted-foreground">
                  {tag.mediaCount}
                </span>
              </label>
              {tag.mediaCount === 0 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-xs"
                  disabled={deletingId === tag.id}
                  aria-label={t("media.deleteTag", { name: tag.name })}
                  onClick={async () => {
                    setDeletingId(tag.id)
                    const deleted = await onDeleteTag(tag.id)
                    setDeletingId(null)
                    if (deleted) {
                      setChecked((current) => {
                        const next = new Set(current)
                        next.delete(tag.id)
                        return next
                      })
                    }
                  }}
                >
                  {deletingId === tag.id ? <Spinner /> : <Trash2Icon />}
                </Button>
              )}
            </div>
          ))}
          {tags.length === 0 && (
            <p className="py-3 text-sm text-muted-foreground">
              {t("media.noTags")}
            </p>
          )}
        </div>

        <div className="flex gap-2">
          <Input
            value={draft}
            placeholder={t("media.newTagPlaceholder")}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter") {
                event.preventDefault()
                void addTag()
              }
            }}
          />
          <Button
            type="button"
            variant="outline"
            disabled={!draft.trim() || creating}
            onClick={() => void addTag()}
          >
            {creating ? <Spinner /> : <TagsIcon />}
            {t("media.createTag")}
          </Button>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            {t("common.cancel")}
          </Button>
          <Button
            disabled={checked.size === 0 || isPending}
            onClick={() => onApply([...checked])}
          >
            {isPending && <Spinner />}
            {t("media.applyTags")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
