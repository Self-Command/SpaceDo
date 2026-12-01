"use client"

import { useState, useTransition } from "react"
import { BookmarkIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import type { MediaItem } from "@/features/media/types"

import { AdminPageHeader } from "../components/admin-page"
import { ConfirmDelete } from "../components/form/confirm-delete"
import { IconPicker, type IconValue } from "../components/form/icon-picker"
import { SortableList } from "../components/form/sortable-list"
import { ListEmpty } from "../components/list-empty"
import { useSortableItems } from "../hooks/use-sortable-items"
import {
  deleteBookmarkAction,
  deleteBookmarkCategoryAction,
  reorderBookmarkCategoriesAction,
  reorderBookmarksAction,
  saveBookmarkAction,
  saveBookmarkCategoryAction,
} from "./actions"
import type { BookmarkInput } from "./schema"

type Category = { id: string; name: string; slug: string }
type BookmarkRow = {
  id: string
  categoryId: string
  title: string
  url: string
  author: string
  note: string
  bookmarkedAt: string
  iconSlug: string | null
  iconMediaId: string | null
  icon: MediaItem | null
  category: Category
}

const today = new Date().toISOString().slice(0, 10)

export function BookmarksManager({
  bookmarks,
  categories,
}: {
  bookmarks: BookmarkRow[]
  categories: Category[]
}) {
  const t = useTranslations("admin")
  const [categoryName, setCategoryName] = useState("")
  const [categoryItems, setCategoryItems] = useState(categories)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [editingBookmark, setEditingBookmark] = useState<BookmarkRow | null>(
    null
  )
  const [draft, setDraft] = useState<{
    categoryId: string
    title: string
    url: string
    author: string
    note: string
    bookmarkedAt: string
    icon: IconValue
  }>({
    categoryId: categoryItems[0]?.id ?? "",
    title: "",
    url: "",
    author: "",
    note: "",
    bookmarkedAt: today,
    icon: { simpleIcon: null, media: null },
  })
  const [isPending, startTransition] = useTransition()
  const {
    ordered: orderedBookmarks,
    onReorder: reorderBookmarks,
    onCommit: commitBookmarkOrder,
  } = useSortableItems(bookmarks, reorderBookmarksAction)

  const moveCategory = (index: number, direction: -1 | 1) => {
    const target = index + direction
    if (target < 0 || target >= categoryItems.length) return
    const next = [...categoryItems]
    ;[next[index], next[target]] = [next[target], next[index]]
    setCategoryItems(next)
    startTransition(async () => {
      await reorderBookmarkCategoriesAction(next.map((item) => item.id))
    })
  }

  const resetBookmark = () => {
    setEditingBookmark(null)
    setDraft({
      categoryId: categoryItems[0]?.id ?? "",
      title: "",
      url: "",
      author: "",
      note: "",
      bookmarkedAt: today,
      icon: { simpleIcon: null, media: null },
    })
  }

  const saveCategory = () => {
    startTransition(async () => {
      const result = await saveBookmarkCategoryAction(
        editingCategory?.id ?? null,
        categoryName
      )
      if (result.ok) window.location.reload()
      else toast.add({ type: "error", title: t("common.checkFields") })
    })
  }

  const saveBookmark = () => {
    const values: BookmarkInput = {
      categoryId: draft.categoryId,
      title: draft.title,
      url: draft.url,
      author: draft.author,
      note: draft.note,
      bookmarkedAt: draft.bookmarkedAt,
      icon: {
        slug: draft.icon.simpleIcon?.slug ?? null,
        mediaId: draft.icon.media?.id ?? null,
      },
    }
    startTransition(async () => {
      const result = await saveBookmarkAction(
        editingBookmark?.id ?? null,
        values
      )
      if (result.ok) {
        toast.add({ type: "success", title: t("common.saved") })
        resetBookmark()
        window.location.reload()
      } else {
        toast.add({ type: "error", title: t("common.checkFields") })
      }
    })
  }

  return (
    <>
      <AdminPageHeader
        title={t("bookmarks.title")}
        description={t("bookmarks.description")}
      />

      <section className="flex flex-col gap-3 rounded-xl border border-line p-4">
        <h2 className="text-sm font-medium">{t("bookmarks.categories")}</h2>
        <div className="flex flex-wrap gap-2">
          {categoryItems.map((category, index) => (
            <div
              key={category.id}
              className="flex items-center gap-1 rounded-lg border border-line px-2 py-1 text-sm"
            >
              <button
                type="button"
                className="text-xs text-muted-foreground disabled:opacity-30"
                disabled={index === 0}
                onClick={() => moveCategory(index, -1)}
                aria-label={t("common.moveUp")}
              >
                ←
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditingCategory(category)
                  setCategoryName(category.name)
                }}
              >
                {category.name}
              </button>
              <button
                type="button"
                className="text-xs text-muted-foreground disabled:opacity-30"
                disabled={index === categoryItems.length - 1}
                onClick={() => moveCategory(index, 1)}
                aria-label={t("common.moveDown")}
              >
                →
              </button>
              <ConfirmDelete
                iconOnly
                title={t("bookmarks.deleteCategoryTitle")}
                description={t("bookmarks.deleteCategoryDescription")}
                onConfirm={async () => {
                  const result = await deleteBookmarkCategoryAction(category.id)
                  if (result.ok) window.location.reload()
                  else
                    toast.add({
                      type: "error",
                      title: t("bookmarks.categoryNotEmpty"),
                    })
                }}
              />
            </div>
          ))}
        </div>
        <div className="flex gap-2">
          <Input
            value={categoryName}
            placeholder={t("bookmarks.categoryName")}
            onChange={(event) => setCategoryName(event.target.value)}
          />
          <Button
            type="button"
            disabled={!categoryName.trim() || isPending}
            onClick={saveCategory}
          >
            {editingCategory ? t("common.save") : t("common.add")}
          </Button>
          {editingCategory && (
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                setEditingCategory(null)
                setCategoryName("")
              }}
            >
              {t("common.cancel")}
            </Button>
          )}
        </div>
      </section>

      {bookmarks.length === 0 ? (
        <ListEmpty
          icon={<BookmarkIcon />}
          title={t("bookmarks.empty")}
          description={t("bookmarks.emptyHint")}
        />
      ) : (
        <SortableList
          items={orderedBookmarks}
          getId={(bookmark) => bookmark.id}
          onReorder={reorderBookmarks}
          onCommit={commitBookmarkOrder}
          dragLabel={t("common.dragToReorder")}
          renderItem={(bookmark) => (
            <div className="flex flex-wrap items-center gap-2 p-3">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{bookmark.title}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {bookmark.category.name} · {bookmark.url}
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  setEditingBookmark(bookmark)
                  setDraft({
                    categoryId: bookmark.categoryId,
                    title: bookmark.title,
                    url: bookmark.url,
                    author: bookmark.author,
                    note: bookmark.note,
                    bookmarkedAt: bookmark.bookmarkedAt,
                    icon: { simpleIcon: null, media: bookmark.icon },
                  })
                }}
              >
                {t("common.edit")}
              </Button>
              <ConfirmDelete
                iconOnly
                title={t("bookmarks.deleteTitle")}
                description={t("bookmarks.deleteDescription")}
                onConfirm={async () => {
                  await deleteBookmarkAction(bookmark.id)
                  window.location.reload()
                }}
              />
            </div>
          )}
        />
      )}

      <section className="flex flex-col gap-4 rounded-xl border border-line p-4">
        <h2 className="text-sm font-medium">
          {editingBookmark ? t("bookmarks.edit") : t("bookmarks.add")}
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field>
            <FieldLabel>{t("bookmarks.category")}</FieldLabel>
            <Select
              items={Object.fromEntries(
                categoryItems.map((category) => [category.id, category.name])
              )}
              value={draft.categoryId}
              onValueChange={(categoryId) => {
                if (categoryId) setDraft({ ...draft, categoryId })
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categoryItems.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
          <Field>
            <FieldLabel>{t("bookmarks.date")}</FieldLabel>
            <Input
              type="date"
              value={draft.bookmarkedAt}
              onChange={(event) =>
                setDraft({ ...draft, bookmarkedAt: event.target.value })
              }
            />
          </Field>
          <Field>
            <FieldLabel>{t("bookmarks.titleField")}</FieldLabel>
            <Input
              value={draft.title}
              onChange={(event) =>
                setDraft({ ...draft, title: event.target.value })
              }
            />
          </Field>
          <Field>
            <FieldLabel>{t("common.url")}</FieldLabel>
            <Input
              value={draft.url}
              onChange={(event) =>
                setDraft({ ...draft, url: event.target.value })
              }
            />
          </Field>
          <Field>
            <FieldLabel>{t("bookmarks.author")}</FieldLabel>
            <Input
              value={draft.author}
              onChange={(event) =>
                setDraft({ ...draft, author: event.target.value })
              }
            />
          </Field>
        </div>
        <Field>
          <FieldLabel>{t("bookmarks.note")}</FieldLabel>
          <Textarea
            rows={3}
            value={draft.note}
            onChange={(event) =>
              setDraft({ ...draft, note: event.target.value })
            }
          />
        </Field>
        <IconPicker
          value={draft.icon}
          onChange={(icon) => setDraft({ ...draft, icon })}
        />
        <div className="flex gap-2">
          <Button
            type="button"
            disabled={
              !draft.title.trim() ||
              !draft.url.trim() ||
              !draft.categoryId ||
              isPending
            }
            onClick={saveBookmark}
          >
            {editingBookmark ? t("common.save") : t("common.add")}
          </Button>
          {editingBookmark && (
            <Button type="button" variant="ghost" onClick={resetBookmark}>
              {t("common.cancel")}
            </Button>
          )}
        </div>
      </section>
    </>
  )
}
