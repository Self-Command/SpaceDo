"use client"

import { useState, useTransition } from "react"
import { LayersIcon, PlusIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import { Field, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import type { MediaItem } from "@/features/media/types"

import { AdminPageHeader } from "../components/admin-page"
import { ConfirmDelete } from "../components/form/confirm-delete"
import { IconPicker, type IconValue } from "../components/form/icon-picker"
import { SortableList } from "../components/form/sortable-list"
import { ListEmpty } from "../components/list-empty"
import { useSortableItems } from "../hooks/use-sortable-items"
import {
  deleteTechCategoryAction,
  deleteTechItemAction,
  reorderTechCategoriesAction,
  reorderTechItemsAction,
  saveTechCategoryAction,
  saveTechItemAction,
} from "./actions"
import type { TechItemInput } from "./schemas"

type TechItemRow = {
  id: string
  categoryId: string
  name: string
  url: string
  iconSlug: string | null
  iconMediaId: string | null
  icon: MediaItem | null
}

type CategoryRow = {
  id: string
  name: string
  items: TechItemRow[]
}

export function TechStackManager({
  categories,
}: {
  categories: CategoryRow[]
}) {
  const t = useTranslations("admin")
  const [selectedId, setSelectedId] = useState(categories[0]?.id ?? "")
  const [categoryName, setCategoryName] = useState("")
  const [editingCategory, setEditingCategory] = useState<string | null>(null)
  const [editingItem, setEditingItem] = useState<TechItemRow | null>(null)
  const [itemDraft, setItemDraft] = useState<{
    name: string
    url: string
    icon: IconValue
  }>({ name: "", url: "", icon: { simpleIcon: null, media: null } })
  const [isPending, startTransition] = useTransition()
  const {
    ordered: orderedCategories,
    onReorder: reorderCategories,
    onCommit: commitCategoryOrder,
  } = useSortableItems(categories, reorderTechCategoriesAction)
  const selected = orderedCategories.find(
    (category) => category.id === selectedId
  )
  const {
    ordered: orderedItems,
    onReorder: reorderItems,
    onCommit: commitItemOrder,
  } = useSortableItems(selected?.items ?? [], reorderTechItemsAction)

  const saveCategory = () => {
    startTransition(async () => {
      const result = await saveTechCategoryAction(editingCategory, categoryName)
      if (result.ok) {
        toast.add({ type: "success", title: t("common.saved") })
        window.location.reload()
      } else {
        toast.add({ type: "error", title: t("common.checkFields") })
      }
    })
  }

  const resetItem = () => {
    setEditingItem(null)
    setItemDraft({ name: "", url: "", icon: { simpleIcon: null, media: null } })
  }

  const saveItem = () => {
    if (!selectedId) return
    const values: TechItemInput = {
      categoryId: selectedId,
      name: itemDraft.name,
      url: itemDraft.url,
      icon: {
        slug: itemDraft.icon.simpleIcon?.slug ?? null,
        mediaId: itemDraft.icon.media?.id ?? null,
      },
    }
    startTransition(async () => {
      const result = await saveTechItemAction(editingItem?.id ?? null, values)
      if (result.ok) {
        toast.add({ type: "success", title: t("common.saved") })
        resetItem()
        window.location.reload()
      } else {
        toast.add({ type: "error", title: t("common.checkFields") })
      }
    })
  }

  return (
    <>
      <AdminPageHeader
        title={t("tech.title")}
        description={t("tech.description")}
      />

      <div className="grid gap-4 lg:grid-cols-[16rem_1fr]">
        <aside className="flex flex-col gap-3">
          {orderedCategories.length > 0 ? (
            <SortableList
              items={orderedCategories}
              getId={(category) => category.id}
              onReorder={reorderCategories}
              onCommit={commitCategoryOrder}
              dragLabel={t("common.dragToReorder")}
              renderItem={(category) => (
                <button
                  type="button"
                  onClick={() => setSelectedId(category.id)}
                  className="w-full border-b border-line px-3 py-2 text-left text-sm last:border-b-0 hover:bg-accent/50 data-[active=true]:bg-accent"
                  data-active={selectedId === category.id}
                >
                  {category.name}
                  <span className="ml-2 text-xs text-muted-foreground">
                    {category.items.length}
                  </span>
                </button>
              )}
            />
          ) : (
            <p className="rounded-xl border border-line p-3 text-sm text-muted-foreground">
              {t("tech.noCategories")}
            </p>
          )}
          <Field>
            <FieldLabel htmlFor="categoryName">
              {t("tech.categoryName")}
            </FieldLabel>
            <div className="flex gap-2">
              <Input
                id="categoryName"
                value={categoryName}
                onChange={(event) => setCategoryName(event.target.value)}
              />
              <Button
                type="button"
                size="sm"
                disabled={!categoryName.trim() || isPending}
                onClick={saveCategory}
              >
                {editingCategory ? t("common.save") : <PlusIcon />}
              </Button>
            </div>
            {editingCategory && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => {
                  setEditingCategory(null)
                  setCategoryName("")
                }}
              >
                {t("common.cancel")}
              </Button>
            )}
          </Field>
        </aside>

        <section className="flex min-w-0 flex-col gap-4">
          {selected ? (
            <>
              <header className="flex items-center justify-between gap-2">
                <h2 className="text-base font-medium">{selected.name}</h2>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingCategory(selected.id)
                      setCategoryName(selected.name)
                    }}
                  >
                    {t("common.edit")}
                  </Button>
                  <ConfirmDelete
                    iconOnly
                    title={t("tech.deleteCategoryTitle")}
                    description={t("tech.deleteCategoryDescription")}
                    onConfirm={async () => {
                      const result = await deleteTechCategoryAction(selected.id)
                      if (result.ok) window.location.reload()
                      else
                        toast.add({
                          type: "error",
                          title: t("tech.deleteCategoryFailed"),
                        })
                    }}
                  />
                </div>
              </header>

              <SortableList
                items={orderedItems}
                getId={(item) => item.id}
                onReorder={reorderItems}
                onCommit={commitItemOrder}
                dragLabel={t("common.dragToReorder")}
                renderItem={(item) => (
                  <div className="flex items-center gap-2 p-3">
                    <span className="min-w-0 flex-1 truncate text-sm">
                      {item.name}
                    </span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => {
                        setEditingItem(item)
                        setItemDraft({
                          name: item.name,
                          url: item.url,
                          icon: { simpleIcon: null, media: item.icon },
                        })
                      }}
                    >
                      {t("common.edit")}
                    </Button>
                    <ConfirmDelete
                      iconOnly
                      title={t("tech.deleteItemTitle")}
                      description={t("tech.deleteItemDescription")}
                      onConfirm={async () => {
                        await deleteTechItemAction(item.id)
                        window.location.reload()
                      }}
                    />
                  </div>
                )}
              />
              {orderedItems.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  {t("tech.noItems")}
                </p>
              )}

              <div className="flex flex-col gap-4 rounded-xl border border-line p-4">
                <h3 className="text-sm font-medium">
                  {editingItem ? t("tech.editItem") : t("tech.addItem")}
                </h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field>
                    <FieldLabel>{t("common.name")}</FieldLabel>
                    <Input
                      value={itemDraft.name}
                      onChange={(event) =>
                        setItemDraft({ ...itemDraft, name: event.target.value })
                      }
                    />
                  </Field>
                  <Field>
                    <FieldLabel>{t("common.url")}</FieldLabel>
                    <Input
                      value={itemDraft.url}
                      onChange={(event) =>
                        setItemDraft({ ...itemDraft, url: event.target.value })
                      }
                    />
                  </Field>
                </div>
                <IconPicker
                  value={itemDraft.icon}
                  onChange={(icon) => setItemDraft({ ...itemDraft, icon })}
                />
                <div className="flex gap-2">
                  <Button
                    type="button"
                    disabled={!itemDraft.name.trim() || isPending}
                    onClick={saveItem}
                  >
                    {editingItem ? t("common.save") : t("common.add")}
                  </Button>
                  {editingItem && (
                    <Button type="button" variant="ghost" onClick={resetItem}>
                      {t("common.cancel")}
                    </Button>
                  )}
                </div>
              </div>
            </>
          ) : (
            <ListEmpty
              icon={<LayersIcon />}
              title={t("tech.noCategories")}
              description={t("tech.noCategoriesHint")}
            />
          )}
        </section>
      </div>
    </>
  )
}
