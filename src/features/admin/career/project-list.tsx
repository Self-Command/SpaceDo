"use client"

import { useTransition } from "react"
import { Link } from "@/i18n/navigation"
import { ChevronRightIcon, FolderGit2Icon, PlusIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import { formatMonth } from "@/features/portfolio/lib/dates"

import { AdminPageHeader } from "../components/admin-page"
import { SortableList } from "../components/form/sortable-list"
import { ListEmpty } from "../components/list-empty"
import { useSortableItems } from "../hooks/use-sortable-items"
import { deleteProjectAction, reorderProjectsAction } from "./actions"
import { IconPreview } from "./project-icon"
import type { ProjectListItem } from "./queries"

export function ProjectList({ items }: { items: ProjectListItem[] }) {
  const t = useTranslations("admin")
  const [, startTransition] = useTransition()
  const { ordered, onReorder, onCommit } = useSortableItems(
    items,
    reorderProjectsAction
  )
  const newButton = (
    <Button nativeButton={false} render={<Link href="/console/projects/new" />}>
      <PlusIcon />
      {t("projects.new")}
    </Button>
  )

  return (
    <>
      <AdminPageHeader
        title={t("projects.title")}
        description={t("projects.description")}
        actions={items.length ? newButton : undefined}
      />
      {items.length === 0 ? (
        <ListEmpty
          icon={<FolderGit2Icon />}
          title={t("projects.empty")}
          description={t("projects.emptyHint")}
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
              <IconPreview icon={item.icon} />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{item.title}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {item.url}
                </p>
              </div>
              <span className="hidden font-mono text-xs text-muted-foreground tabular-nums sm:block">
                {formatMonth(item.startDate)} —{" "}
                {item.endDate ? formatMonth(item.endDate) : t("common.present")}
              </span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-destructive"
                onClick={() => {
                  if (!window.confirm(t("projects.deleteConfirm"))) return
                  startTransition(async () => {
                    await deleteProjectAction(item.id)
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
                render={<Link href={`/console/projects/${item.id}`} />}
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
