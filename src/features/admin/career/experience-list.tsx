"use client"

import { useTransition } from "react"
import { Link } from "@/i18n/navigation"
import { ChevronRightIcon, PlusIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"

import { AdminPageHeader } from "../components/admin-page"
import { SortableList } from "../components/form/sortable-list"
import { ListEmpty } from "../components/list-empty"
import { useSortableItems } from "../hooks/use-sortable-items"
import { deleteExperienceAction, reorderExperiencesAction } from "./actions"

type ExperienceRow = {
  id: string
  companyName: string
  location: string
  positions: {
    id: string
    title: string
    startDate: string
    endDate: string | null
  }[]
}

export function ExperienceList({ items }: { items: ExperienceRow[] }) {
  const t = useTranslations("admin")
  const [, startTransition] = useTransition()
  const { ordered, onReorder, onCommit } = useSortableItems(
    items,
    reorderExperiencesAction
  )

  const newButton = (
    <Button
      nativeButton={false}
      render={<Link href="/console/experience/new" />}
    >
      <PlusIcon />
      {t("experience.new")}
    </Button>
  )

  return (
    <>
      <AdminPageHeader
        title={t("experience.title")}
        description={t("experience.description")}
        actions={items.length ? newButton : undefined}
      />
      {items.length === 0 ? (
        <ListEmpty
          title={t("experience.empty")}
          description={t("experience.emptyHint")}
          icon={<PlusIcon />}
          action={newButton}
        />
      ) : (
        <SortableList
          items={ordered}
          getId={(item) => item.id}
          onReorder={onReorder}
          onCommit={onCommit}
          dragLabel={t("common.dragToReorder")}
          renderItem={(item) => (
            <div className="flex items-center gap-3 p-4">
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-medium">
                  {item.companyName}
                </span>
                <span className="text-xs text-muted-foreground">
                  {item.positions.map((position) => position.title).join(" · ")}
                </span>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-destructive"
                onClick={() => {
                  if (!window.confirm(t("experience.deleteConfirm"))) return
                  startTransition(async () => {
                    await deleteExperienceAction(item.id)
                    window.location.reload()
                  })
                }}
              >
                {t("common.delete")}
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                nativeButton={false}
                render={<Link href={`/console/experience/${item.id}`} />}
                aria-label={t("common.edit")}
              >
                <ChevronRightIcon />
              </Button>
            </div>
          )}
        />
      )}
    </>
  )
}
