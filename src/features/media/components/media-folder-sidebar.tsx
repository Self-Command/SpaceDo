"use client"

import { useMemo, useState, useTransition } from "react"
import {
  FilesIcon,
  FolderIcon,
  FolderPlusIcon,
  InboxIcon,
  MoreHorizontalIcon,
  PencilIcon,
  Trash2Icon,
} from "lucide-react"
import { useTranslations } from "next-intl"

import { cn } from "@/lib/utils"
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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"

import {
  createMediaFolderAction,
  deleteMediaFolderAction,
  updateMediaFolderAction,
} from "../actions"
import { wouldCreateFolderCycle } from "../lib/folders"
import { ALL_MEDIA, UNFILED_MEDIA } from "../lib/view"
import type { MediaFolderItem, MediaItem } from "../types"

export type MediaFolderSelection = string

type FlatFolder = MediaFolderItem & { depth: number }

function flattenFolders(folders: MediaFolderItem[]) {
  const byParent = new Map<string | null, MediaFolderItem[]>()
  const known = new Set(folders.map((folder) => folder.id))

  for (const folder of folders) {
    const parent =
      folder.parentId && known.has(folder.parentId) ? folder.parentId : null
    const siblings = byParent.get(parent) ?? []
    siblings.push(folder)
    byParent.set(parent, siblings)
  }

  for (const siblings of byParent.values()) {
    siblings.sort((a, b) => a.name.localeCompare(b.name))
  }

  const result: FlatFolder[] = []
  const seen = new Set<string>()

  const walk = (parentId: string | null, depth: number) => {
    for (const folder of byParent.get(parentId) ?? []) {
      if (seen.has(folder.id)) continue
      seen.add(folder.id)
      result.push({ ...folder, depth })
      walk(folder.id, depth + 1)
    }
  }

  walk(null, 0)

  for (const folder of folders) {
    if (!seen.has(folder.id)) result.push({ ...folder, depth: 0 })
  }

  return result
}

export function MediaFolderSidebar({
  folders,
  items,
  selected,
  onSelect,
  onChanged,
}: {
  folders: MediaFolderItem[]
  items: MediaItem[]
  selected: MediaFolderSelection
  onSelect: (value: MediaFolderSelection) => void
  onChanged: () => void
}) {
  const t = useTranslations("admin")
  const flatFolders = useMemo(() => flattenFolders(folders), [folders])
  const counts = useMemo(() => {
    const directCounts = new Map<string, number>()
    const children = new Map<string, string[]>()
    let unfiled = 0

    for (const folder of folders) {
      if (!folder.parentId) continue
      const siblings = children.get(folder.parentId) ?? []
      siblings.push(folder.id)
      children.set(folder.parentId, siblings)
    }

    for (const item of items) {
      if (item.folderId) {
        directCounts.set(
          item.folderId,
          (directCounts.get(item.folderId) ?? 0) + 1
        )
      } else {
        unfiled++
      }
    }

    const memo = new Map<string, number>()
    const visiting = new Set<string>()
    const countFolder = (folderId: string): number => {
      const cached = memo.get(folderId)
      if (cached !== undefined) return cached
      if (visiting.has(folderId)) return directCounts.get(folderId) ?? 0

      visiting.add(folderId)
      const total =
        (directCounts.get(folderId) ?? 0) +
        (children.get(folderId) ?? []).reduce(
          (sum, childId) => sum + countFolder(childId),
          0
        )
      visiting.delete(folderId)
      memo.set(folderId, total)
      return total
    }

    const folderCounts = new Map(
      folders.map((folder) => [folder.id, countFolder(folder.id)])
    )

    return { folderCounts, unfiled }
  }, [folders, items])
  const [form, setForm] = useState<
    | { mode: "create"; parentId: string | null }
    | { mode: "rename"; folder: MediaFolderItem }
    | null
  >(null)
  const [deleteTarget, setDeleteTarget] = useState<MediaFolderItem | null>(null)

  return (
    <>
      <aside className="flex w-full flex-col gap-3 lg:w-56 lg:shrink-0">
        <div className="flex items-center justify-between gap-2 px-1">
          <h2 className="text-sm font-medium">{t("media.folders")}</h2>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={t("media.newFolder")}
            title={t("media.newFolder")}
            onClick={() =>
              setForm({
                mode: "create",
                parentId:
                  selected !== ALL_MEDIA && selected !== UNFILED_MEDIA
                    ? selected
                    : null,
              })
            }
          >
            <FolderPlusIcon />
          </Button>
        </div>

        <nav className="flex max-h-64 flex-col gap-0.5 overflow-y-auto pr-0.5 lg:max-h-[calc(100svh-16rem)]">
          <SimpleFolderRow
            active={selected === ALL_MEDIA}
            count={items.length}
            icon={<FilesIcon />}
            label={t("media.allFiles")}
            onClick={() => onSelect(ALL_MEDIA)}
          />
          <SimpleFolderRow
            active={selected === UNFILED_MEDIA}
            count={counts.unfiled}
            icon={<InboxIcon />}
            label={t("media.unfiled")}
            onClick={() => onSelect(UNFILED_MEDIA)}
          />

          {flatFolders.length > 0 && <div className="my-1 h-px bg-line" />}

          {flatFolders.map((folder) => (
            <FolderRow
              key={folder.id}
              active={selected === folder.id}
              count={counts.folderCounts.get(folder.id) ?? 0}
              depth={folder.depth}
              folder={folder}
              onClick={() => onSelect(folder.id)}
              onDelete={() => setDeleteTarget(folder)}
              onRename={() => setForm({ mode: "rename", folder })}
            />
          ))}

          {flatFolders.length === 0 && (
            <p className="px-2 py-3 text-xs text-muted-foreground">
              {t("media.noFolders")}
            </p>
          )}
        </nav>
      </aside>

      <FolderFormDialog
        folders={folders}
        form={form}
        onClose={() => setForm(null)}
        onChanged={onChanged}
      />

      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("media.deleteFolder")}</AlertDialogTitle>
            <AlertDialogDescription>
              {t("media.deleteFolderDescription", {
                name: deleteTarget?.name ?? "",
              })}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>{t("common.cancel")}</AlertDialogCancel>
            <DeleteFolderAction
              folder={deleteTarget}
              onDeleted={() => {
                setDeleteTarget(null)
                onChanged()
              }}
            />
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  )
}

function SimpleFolderRow({
  active,
  count,
  icon,
  label,
  onClick,
}: {
  active: boolean
  count: number
  icon: React.ReactNode
  label: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "flex items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm transition-colors outline-none hover:bg-accent/60 focus-visible:ring-[3px] focus-visible:ring-ring/50",
        active && "bg-accent text-accent-foreground"
      )}
    >
      <span className="text-muted-foreground [&_svg]:size-4">{icon}</span>
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <span className="font-mono text-xs text-muted-foreground">{count}</span>
    </button>
  )
}

function FolderRow({
  active,
  count,
  depth,
  folder,
  onClick,
  onDelete,
  onRename,
}: {
  active: boolean
  count: number
  depth: number
  folder: MediaFolderItem
  onClick: () => void
  onDelete: () => void
  onRename: () => void
}) {
  const t = useTranslations("admin")

  return (
    <div
      className={cn(
        "group flex items-center gap-0.5 rounded-lg pr-1 transition-colors",
        active ? "bg-accent" : "hover:bg-accent/60"
      )}
    >
      <button
        type="button"
        onClick={onClick}
        className="flex min-w-0 flex-1 items-center gap-2 rounded-lg py-2 text-left text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
        style={{ paddingLeft: 10 + depth * 14 }}
      >
        <FolderIcon className="size-4 shrink-0 text-muted-foreground" />
        <span className="min-w-0 flex-1 truncate">{folder.name}</span>
        <span className="font-mono text-xs text-muted-foreground">{count}</span>
      </button>

      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              type="button"
              variant="ghost"
              size="icon-xs"
              className="opacity-100 data-popup-open:opacity-100 lg:opacity-0 lg:group-hover:opacity-100"
              aria-label={t("media.folderActions")}
            />
          }
        >
          <MoreHorizontalIcon />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={onRename}>
            <PencilIcon />
            {t("media.renameFolder")}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem variant="destructive" onClick={onDelete}>
            <Trash2Icon />
            {t("media.deleteFolder")}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

function FolderFormDialog({
  folders,
  form,
  onClose,
  onChanged,
}: {
  folders: MediaFolderItem[]
  form:
    | { mode: "create"; parentId: string | null }
    | { mode: "rename"; folder: MediaFolderItem }
    | null
  onClose: () => void
  onChanged: () => void
}) {
  return (
    <Dialog open={form !== null} onOpenChange={(open) => !open && onClose()}>
      {form && (
        <FolderFormBody
          key={form.mode === "rename" ? `rename:${form.folder.id}` : "create"}
          folders={folders}
          form={form}
          onClose={onClose}
          onChanged={onChanged}
        />
      )}
    </Dialog>
  )
}

function FolderFormBody({
  folders,
  form,
  onClose,
  onChanged,
}: {
  folders: MediaFolderItem[]
  form:
    | { mode: "create"; parentId: string | null }
    | { mode: "rename"; folder: MediaFolderItem }
  onClose: () => void
  onChanged: () => void
}) {
  const t = useTranslations("admin")
  const [name, setName] = useState(
    form.mode === "rename" ? form.folder.name : ""
  )
  const [parentId, setParentId] = useState(
    form.mode === "rename"
      ? (form.folder.parentId ?? "__root__")
      : (form.parentId ?? "__root__")
  )
  const [isPending, startTransition] = useTransition()
  const parentOptions = useMemo(
    () =>
      flattenFolders(folders).filter(
        (folder) =>
          form.mode !== "rename" ||
          !wouldCreateFolderCycle(folders, form.folder.id, folder.id)
      ),
    [folders, form]
  )

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (!name.trim()) return

    startTransition(async () => {
      const result =
        form.mode === "create"
          ? await createMediaFolderAction({
              name,
              parentId: parentId === "__root__" ? null : parentId,
            })
          : await updateMediaFolderAction({
              id: form.folder.id,
              name,
              parentId: parentId === "__root__" ? null : parentId,
            })

      if (result.ok) {
        toast.add({
          type: "success",
          title:
            form.mode === "create"
              ? t("media.folderCreated")
              : t("media.folderRenamed"),
        })
        onClose()
        onChanged()
      } else {
        toast.add({ type: "error", title: result.error })
      }
    })
  }

  return (
    <DialogContent>
      <form className="flex flex-col gap-5" onSubmit={submit}>
        <DialogHeader>
          <DialogTitle>
            {form.mode === "rename"
              ? t("media.renameFolder")
              : t("media.newFolder")}
          </DialogTitle>
          <DialogDescription>{t("media.folderDescription")}</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-2">
          <label htmlFor="folder-name" className="text-sm font-medium">
            {t("media.folderName")}
          </label>
          <Input
            id="folder-name"
            autoFocus
            value={name}
            maxLength={80}
            onChange={(event) => setName(event.target.value)}
          />
        </div>

        <div className="flex flex-col gap-2">
          <label htmlFor="folder-parent" className="text-sm font-medium">
            {t("media.parentFolder")}
          </label>
          <Select
            items={{
              __root__: t("media.rootFolder"),
              ...Object.fromEntries(
                parentOptions.map((folder) => [
                  folder.id,
                  `${"  ".repeat(folder.depth)}${folder.name}`,
                ])
              ),
            }}
            value={parentId}
            onValueChange={(value) => setParentId(String(value))}
          >
            <SelectTrigger id="folder-parent" className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="__root__">{t("media.rootFolder")}</SelectItem>
              {parentOptions.map((folder) => (
                <SelectItem key={folder.id} value={folder.id}>
                  {`${"  ".repeat(folder.depth)}${folder.name}`}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" disabled={!name.trim() || isPending}>
            {isPending && <Spinner />}
            {t("common.save")}
          </Button>
        </DialogFooter>
      </form>
    </DialogContent>
  )
}

function DeleteFolderAction({
  folder,
  onDeleted,
}: {
  folder: MediaFolderItem | null
  onDeleted: () => void
}) {
  const t = useTranslations("admin")
  const [isPending, startTransition] = useTransition()

  return (
    <AlertDialogAction
      variant="destructive"
      disabled={!folder || isPending}
      onClick={(event) => {
        event.preventDefault()
        if (!folder) return
        startTransition(async () => {
          const result = await deleteMediaFolderAction(folder.id)
          if (result.ok) {
            toast.add({ type: "success", title: t("media.folderDeleted") })
            onDeleted()
          } else {
            toast.add({ type: "error", title: result.error })
          }
        })
      }}
    >
      {isPending && <Spinner />}
      {t("common.delete")}
    </AlertDialogAction>
  )
}
