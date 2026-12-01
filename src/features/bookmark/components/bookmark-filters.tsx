"use client"

import { useTranslations } from "next-intl"

import {
  BOOKMARK_CATEGORY_PARAMS,
  useBookmarkFilters,
  type BookmarkCategoryParam,
} from "../lib/search-params"

const CATEGORY_LABEL_KEYS = {
  article: "filters.article",
  course: "filters.course",
  book: "filters.book",
  reference: "filters.reference",
  "ui-library": "filters.ui-library",
  software: "filters.software",
  inspiration: "filters.inspiration",
} as const satisfies Record<
  BookmarkCategoryParam,
  | "filters.article"
  | "filters.course"
  | "filters.book"
  | "filters.reference"
  | "filters.ui-library"
  | "filters.software"
  | "filters.inspiration"
>

function FilterTab({
  active,
  onClick,
  children,
}: {
  active: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className="border-r border-line p-4 font-mono text-[.8125rem]/4 font-medium tracking-wide text-muted-foreground uppercase transition-[color,background-color] ease-out hover:bg-accent-muted aria-pressed:bg-accent-muted aria-pressed:text-foreground"
    >
      {children}
    </button>
  )
}

export function BookmarkFilters() {
  const t = useTranslations("bookmarks")
  const [filters, setFilters] = useBookmarkFilters()

  return (
    <div className="no-scrollbar scroll-fade-x overflow-x-auto">
      <div
        className="flex w-max items-center pr-2 whitespace-nowrap"
        role="group"
        aria-labelledby="bookmark-category-filter-label"
      >
        <span id="bookmark-category-filter-label" className="sr-only">
          {t("filters.label")}
        </span>

        <FilterTab
          active={filters.category === null}
          onClick={() => setFilters({ category: null })}
        >
          {t("filters.all")}
        </FilterTab>

        {BOOKMARK_CATEGORY_PARAMS.map((category) => (
          <FilterTab
            key={category}
            active={filters.category === category}
            onClick={() => setFilters({ category })}
          >
            {t(CATEGORY_LABEL_KEYS[category])}
          </FilterTab>
        ))}
      </div>
    </div>
  )
}
