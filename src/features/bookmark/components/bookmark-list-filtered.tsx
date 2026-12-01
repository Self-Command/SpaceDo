"use client"

import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"

import { useBookmarkFilters } from "../lib/search-params"
import type { BookmarkListEntry } from "../types"
import { BookmarkList } from "./bookmark-list"

export function BookmarkListFiltered({
  entries,
}: {
  entries: BookmarkListEntry[]
}) {
  const t = useTranslations("bookmarks")
  const [filters, setFilters] = useBookmarkFilters()

  const filteredEntries = entries.filter(
    (entry) => !filters.category || entry.category === filters.category
  )

  if (filteredEntries.length === 0) {
    return (
      <div className="flex flex-col items-start gap-2 border-b border-line p-4">
        <p className="font-mono text-sm">{t("empty.title")}</p>
        <p className="text-sm text-muted-foreground">
          {t("empty.description")}
        </p>

        <Button variant="eink" size="sm" onClick={() => setFilters(null)}>
          {t("clearFilter")}
        </Button>
      </div>
    )
  }

  return <BookmarkList entries={filteredEntries} />
}
