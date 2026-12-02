"use client"

import { useEffect, useState, useTransition } from "react"
import { Link } from "@/i18n/navigation"
import { formatBytes } from "@/utils/format"
import { format } from "date-fns"
import {
  ArrowUpRightIcon,
  ExternalLinkIcon,
  FolderIcon,
  LinkIcon,
  PlusIcon,
  TagIcon,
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
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"
import { Skeleton } from "@/components/ui/skeleton"
import { Spinner } from "@/components/ui/spinner"
import { toast } from "@/components/ui/toast"
import { CopyButton } from "@/components/copy-button"

import {
  createMediaTagAction,
  deleteMediaAction,
  getMediaUsagesAction,
  moveMediaAction,
  setMediaTagsAction,
  updateMediaAltAction,
} from "../actions"
import { getMediaUrl } from "../lib/constants"
import { getMediaFolderPath } from "../lib/folders"
import type {
  MediaFolderItem,
  MediaItem,
  MediaTagItem,
  MediaUsageItem,
} from "../types"
import { MediaThumbnail } from "./media-thumbnail"

export function MediaDetailsSheet({
  item,
  folders,
  tags,
  onOpenChange,
  onChanged,
}: {
  item: MediaItem | null
  folders: MediaFolderItem[]
  tags: MediaTagItem[]
  onOpenChange: (open: boolean) => void
  /** Called after the alt text is saved or the file is deleted. */
  onChanged: () => void
}) {
  return (
    <Sheet open={item !== null} onOpenChange={onOpenChange}>
      <SheetContent className="w-full gap-0 overflow-y-auto p-0 data-[side=right]:sm:max-w-md">
        {item && (
          <MediaDetails
            key={item.id}
            item={item}
            folders={folders}
            tags={tags}
            onChanged={onChanged}
            onDeleted={() => onOpenChange(false)}
          />
        )}
      </SheetContent>
    </Sheet>
  )
}

function MediaDetails({
  item,
  folders,
  tags,
  onChanged,
  onDeleted,
}: {
  item: MediaItem
  folders: MediaFolderItem[]
  tags: MediaTagItem[]
  onChanged: () => void
  onDeleted: () => void
}) {
  const t = useTranslations("admin")
  const url = getMediaUrl(item.key)
  const [usages, setUsages] = useState<MediaUsageItem[] | null>(null)

  useEffect(() => {
    let active = true
    getMediaUsagesAction(item.id).then((result) => {
      if (active) setUsages(result)
    })
    return () => {
      active = false
    }
  }, [item.id])

  return (
    <>
      <SheetHeader className="border-b border-line p-4 pr-12">
        <SheetTitle className="truncate">{item.fileName}</SheetTitle>
        <SheetDescription>
          {t("media.createdAt")}{" "}
          {format(new Date(item.createdAt), "yyyy-MM-dd")}
        </SheetDescription>
      </SheetHeader>

      <MediaThumbnail
        item={item}
        fit="contain"
        className="aspect-4/3 shrink-0 border-b border-line"
      />

      <div className="flex flex-col gap-6 p-4">
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm [&_dd]:min-w-0 [&_dd]:truncate [&_dt]:text-muted-foreground">
          <dt>{t("media.filename")}</dt>
          <dd className="font-mono text-xs/5">{item.mimeType}</dd>
          <dt>{t("media.size")}</dt>
          <dd className="font-mono text-xs/5">{formatBytes(item.size)}</dd>
          {item.width && item.height && (
            <>
              <dt>{t("media.details")}</dt>
              <dd className="font-mono text-xs/5">
                {item.width} × {item.height}
              </dd>
            </>
          )}
          <dt>URL</dt>
          <dd className="flex items-center gap-1">
            <a
              href={url}
              target="_blank"
              rel="noopener"
              className="truncate font-mono text-xs/5 underline-offset-4 hover:underline"
            >
              {url}
            </a>
            <ExternalLinkIcon className="size-3 shrink-0 text-muted-foreground" />
          </dd>
        </dl>

        <div className="flex flex-wrap gap-2">
          <CopyButton
            className="w-auto gap-2 px-2.5"
            variant="outline"
            size="sm"
            text={url}
            aria-label={t("media.copy")}
            idleIcon={<LinkIcon />}
          >
            {t("media.copy")}
          </CopyButton>
          {item.kind === "image" && (
            <CopyButton
              className="w-auto gap-2 px-2.5"
              variant="outline"
              size="sm"
              text={`![${item.alt}](${url})`}
              aria-label={t("media.copyMarkdown")}
            >
              {t("media.copyMarkdown")}
            </CopyButton>
          )}
        </div>

        {item.kind === "image" && (
          <AltTextForm item={item} onSaved={onChanged} />
        )}

        <FolderForm
          key={`${item.id}:${item.folderId ?? "root"}`}
          item={item}
          folders={folders}
          onChanged={onChanged}
        />
        <TagsForm item={item} tags={tags} onChanged={onChanged} />

        <Separator />

        <section className="flex flex-col gap-3">
          <h3 className="text-sm font-medium">{t("media.usages")}</h3>
          <UsageList usages={usages} />
        </section>

        <Separator />

        <DeleteMedia
          item={item}
          isUsed={(usages?.length ?? item.usageCount) > 0}
          onDeleted={() => {
            onDeleted()
            onChanged()
          }}
        />
      </div>
    </>
  )
}

function AltTextForm({
  item,
  onSaved,
}: {
  item: MediaItem
  onSaved: () => void
}) {
  const t = useTranslations("admin")
  const [alt, setAlt] = useState(item.alt)
  const [isPending, startTransition] = useTransition()
  const isDirty = alt.trim() !== item.alt

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        startTransition(async () => {
          const result = await updateMediaAltAction(item.id, alt)
          if (result.ok) {
            toast.add({ type: "success", title: t("common.saved") })
            onSaved()
          } else {
            toast.add({ type: "error", title: t("common.checkFields") })
          }
        })
      }}
    >
      <Field>
        <FieldLabel htmlFor="media-alt">{t("media.alt")}</FieldLabel>
        <div className="flex gap-2">
          <Input
            id="media-alt"
            value={alt}
            maxLength={500}
            placeholder={t("media.altHint")}
            onChange={(event) => setAlt(event.target.value)}
          />
          <Button
            type="submit"
            variant="secondary"
            disabled={!isDirty || isPending}
          >
            {isPending && <Spinner />}
            {t("common.save")}
          </Button>
        </div>
        <FieldDescription>{t("media.altHint")}</FieldDescription>
      </Field>
    </form>
  )
}

function FolderForm({
  item,
  folders,
  onChanged,
}: {
  item: MediaItem
  folders: MediaFolderItem[]
  onChanged: () => void
}) {
  const t = useTranslations("admin")
  const [value, setValue] = useState(item.folderId ?? "__root__")
  const [isPending, startTransition] = useTransition()

  const move = (next: string) => {
    setValue(next)
    startTransition(async () => {
      const result = await moveMediaAction(
        [item.id],
        next === "__root__" ? null : next
      )
      if (result.ok) {
        toast.add({ type: "success", title: t("media.moved") })
        onChanged()
      } else {
        setValue(item.folderId ?? "__root__")
        toast.add({ type: "error", title: result.error })
      }
    })
  }

  return (
    <Field>
      <FieldLabel htmlFor="media-folder">{t("media.folder")}</FieldLabel>
      <Select
        items={{
          __root__: t("media.unfiled"),
          ...Object.fromEntries(
            folders.map((folder) => [
              folder.id,
              getMediaFolderPath(folders, folder.id),
            ])
          ),
        }}
        value={value}
        onValueChange={(next) => move(String(next))}
      >
        <SelectTrigger
          id="media-folder"
          className="w-full"
          disabled={isPending}
        >
          <FolderIcon />
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="__root__">{t("media.unfiled")}</SelectItem>
          {folders.map((folder) => (
            <SelectItem key={folder.id} value={folder.id}>
              {getMediaFolderPath(folders, folder.id)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </Field>
  )
}

function TagsForm({
  item,
  tags,
  onChanged,
}: {
  item: MediaItem
  tags: MediaTagItem[]
  onChanged: () => void
}) {
  const t = useTranslations("admin")
  const [draft, setDraft] = useState("")
  const [isPending, startTransition] = useTransition()

  const saveTags = (nextIds: string[], successTitle: string) => {
    startTransition(async () => {
      const result = await setMediaTagsAction([item.id], nextIds)
      if (result.ok) {
        toast.add({ type: "success", title: successTitle })
        onChanged()
      } else {
        toast.add({ type: "error", title: result.error })
      }
    })
  }

  const addTag = () => {
    const name = draft.trim()
    if (!name) return

    startTransition(async () => {
      let tag = tags.find(
        (candidate) => candidate.name.toLowerCase() === name.toLowerCase()
      )

      if (!tag) {
        const created = await createMediaTagAction(name)
        if (!created.ok) {
          toast.add({ type: "error", title: created.error })
          return
        }
        tag = created.data
      }

      const next = new Set([...item.tags.map((entry) => entry.id), tag.id])
      const result = await setMediaTagsAction([item.id], [...next])
      if (result.ok) {
        setDraft("")
        toast.add({ type: "success", title: t("media.tagsUpdated") })
        onChanged()
      } else {
        toast.add({ type: "error", title: result.error })
      }
    })
  }

  return (
    <div className="flex flex-col gap-2">
      <span className="text-sm font-medium">{t("media.tags")}</span>

      <div className="flex flex-wrap gap-1.5">
        {item.tags.map((tag) => (
          <Badge key={tag.id} variant="secondary" className="gap-1 pr-1">
            {tag.name}
            <button
              type="button"
              className="rounded-full p-0.5 outline-none hover:bg-background/80 focus-visible:ring-2 focus-visible:ring-ring"
              aria-label={t("media.removeTag", { name: tag.name })}
              disabled={isPending}
              onClick={() =>
                saveTags(
                  item.tags
                    .filter((entry) => entry.id !== tag.id)
                    .map((entry) => entry.id),
                  t("media.tagsUpdated")
                )
              }
            >
              <XIcon className="size-3" />
            </button>
          </Badge>
        ))}
        {item.tags.length === 0 && (
          <span className="text-xs text-muted-foreground">
            {t("media.noTags")}
          </span>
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
              addTag()
            }
          }}
        />
        <Button
          type="button"
          variant="outline"
          disabled={!draft.trim() || isPending}
          onClick={addTag}
        >
          {isPending ? <Spinner /> : <PlusIcon />}
          {t("media.addTag")}
        </Button>
      </div>
      <FieldDescription className="flex items-center gap-1.5">
        <TagIcon className="size-3.5" />
        {t("media.tagHint")}
      </FieldDescription>
    </div>
  )
}

function UsageList({ usages }: { usages: MediaUsageItem[] | null }) {
  const t = useTranslations("admin")
  if (usages === null) {
    return (
      <div className="flex flex-col gap-2">
        <Skeleton className="h-9 w-full" />
        <Skeleton className="h-9 w-2/3" />
      </div>
    )
  }

  if (usages.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">{t("media.noUsages")}</p>
    )
  }

  return (
    <ul className="flex flex-col overflow-hidden rounded-lg border border-line">
      {usages.map((usage) => (
        <li
          key={`${usage.entityType}:${usage.entityId}:${usage.field}`}
          className="border-b border-line last:border-b-0"
        >
          <Link
            href={usage.href}
            className="group flex items-center gap-3 px-3 py-2 text-sm hover:bg-accent/50"
          >
            <div className="flex min-w-0 flex-1 flex-col">
              <span className="truncate font-medium">{usage.label}</span>
              <span className="font-mono text-xs text-muted-foreground">
                {usage.entityType} · {usage.field}
              </span>
            </div>
            <ArrowUpRightIcon className="size-4 text-muted-foreground" />
          </Link>
        </li>
      ))}
    </ul>
  )
}

function DeleteMedia({
  item,
  isUsed,
  onDeleted,
}: {
  item: MediaItem
  isUsed: boolean
  onDeleted: () => void
}) {
  const t = useTranslations("admin")
  const [open, setOpen] = useState(false)
  const [isPending, startTransition] = useTransition()

  const confirm = () => {
    startTransition(async () => {
      const result = await deleteMediaAction(item.id)
      if (result.ok) {
        toast.add({ type: "success", title: t("common.saved") })
        setOpen(false)
        onDeleted()
      } else {
        toast.add({ type: "error", title: t("common.checkFields") })
      }
    })
  }

  return (
    <div className="flex flex-col gap-2">
      <AlertDialog open={open} onOpenChange={setOpen}>
        <AlertDialogTrigger
          render={
            <Button variant="destructive" className="w-fit" disabled={isUsed} />
          }
        >
          <Trash2Icon />
          {t("media.delete")}
        </AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t("media.deleteConfirm")}</AlertDialogTitle>
            <AlertDialogDescription>{item.fileName}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>
              {t("common.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={confirm}
              disabled={isPending}
            >
              {isPending && <Spinner />}
              {t("common.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {isUsed && (
        <p className="text-sm text-muted-foreground">{t("media.inUse")}</p>
      )}
    </div>
  )
}
