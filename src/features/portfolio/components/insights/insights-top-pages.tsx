import type { Route } from "next"
import Link from "next/link"
import { formatNumber, toFormatLocale } from "@/utils/format"
import { getLocale, getTranslations } from "next-intl/server"

import { Skeleton } from "@/components/ui/skeleton"
import { PanelHeader, PanelTitle } from "@/features/portfolio/components/panel"
import { PanelTitleCopy } from "@/features/portfolio/components/panel-title-copy"
import type { InsightsPage } from "@/features/portfolio/data/insights"

const ID = "top-pages"

export async function InsightsTopPages({ pages }: { pages: InsightsPage[] }) {
  const t = await getTranslations("insights")
  const locale = toFormatLocale(await getLocale())

  return (
    <section id={ID}>
      <InsightsTopPagesHeading title={t("topPages.title")} />
      <InsightsTopPagesColumns
        pathLabel={t("topPages.path")}
        viewsLabel={t("topPages.views")}
      />

      <ol className="grid grid-cols-1 gap-4 p-4">
        {pages.map((page) => (
          <li
            key={page.path}
            className="flex items-baseline gap-2 font-mono text-sm/4"
          >
            <Link
              href={page.path as Route}
              className="flex min-w-0"
              title={page.path}
            >
              <MiddleTruncatedPath path={page.path} />
            </Link>
            <span
              className="flex-1 translate-y-0.75 border-b border-dashed border-line"
              aria-hidden
            />
            <span className="font-medium">
              {formatNumber(page.pageviews, locale)}
              <span className="sr-only"> {t("topPages.viewsSr")}</span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}

function MiddleTruncatedPath({ path }: { path: string }) {
  const index = path.lastIndexOf("/")

  return (
    <>
      <span className="truncate">{path.slice(0, index)}</span>
      <span className="max-w-full shrink-0 truncate">{path.slice(index)}</span>
    </>
  )
}

function InsightsTopPagesHeading({ title }: { title: string }) {
  return (
    <PanelHeader>
      <PanelTitle>
        <a href={`#${ID}`}>{title}</a>
        <PanelTitleCopy id={ID} />
      </PanelTitle>
    </PanelHeader>
  )
}

/**
 * Visual only: an `ol` cannot hold a header row, and each row already
 * announces its count as views.
 */
function InsightsTopPagesColumns({
  pathLabel,
  viewsLabel,
}: {
  pathLabel: string
  viewsLabel: string
}) {
  return (
    <div
      className="screen-line-bottom flex justify-between gap-4 px-4 py-2 text-[0.625rem]/4 font-medium tracking-wider text-muted-foreground uppercase"
      aria-hidden
    >
      <span>{pathLabel}</span>
      <span>{viewsLabel}</span>
    </div>
  )
}

/** Bar heights match one row of `text-sm/4`. */
export function InsightsTopPagesSkeleton() {
  return (
    <div aria-hidden inert>
      <div className="screen-line-bottom h-12" />

      <div className="grid gap-4 p-4">
        {Array.from({ length: 10 }, (_, index) => (
          <Skeleton key={index} className="h-4 w-full" />
        ))}
      </div>
    </div>
  )
}
