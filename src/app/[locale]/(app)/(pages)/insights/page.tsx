import { Suspense } from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getCustomPageMetadata, localizedPath } from "@/i18n/metadata"
import { routing } from "@/i18n/routing"
import { formatDate, toFormatLocale } from "@/utils/format"
import { format } from "date-fns"
import { hasLocale } from "next-intl"
import { getLocale, getTranslations } from "next-intl/server"

import { jsonLdBreadcrumbList, JsonLdScript } from "@/lib/json-ld"
import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import {
  PageHeading,
  PageHeadingDescription,
  PageHeadingTagline,
  PageHeadingTitle,
} from "@/components/page-heading"
import { getPageSeo } from "@/features/page-text/data/queries"
import {
  InsightsChart,
  InsightsChartSkeleton,
} from "@/features/portfolio/components/insights/insights-chart"
import {
  InsightsMetrics,
  InsightsMetricsSkeleton,
} from "@/features/portfolio/components/insights/insights-metrics"
import {
  InsightsTopPages,
  InsightsTopPagesSkeleton,
} from "@/features/portfolio/components/insights/insights-top-pages"
import { getPlottedRange } from "@/features/portfolio/components/insights/plotted-range"
import { getInsights } from "@/features/portfolio/data/insights"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const copy = await getPageSeo("insights", locale)
  return getCustomPageMetadata(locale, "/insights", copy)
}

export default async function InsightsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale: requestedLocale } = await params
  if (!hasLocale(routing.locales, requestedLocale)) notFound()
  const t = await getTranslations("insights")
  const nav = await getTranslations("nav")

  return (
    <>
      <JsonLdScript
        data={jsonLdBreadcrumbList([
          {
            name: nav("home"),
            href: localizedPath(requestedLocale, "/"),
          },
          {
            name: nav("insights"),
            href: localizedPath(requestedLocale, "/insights"),
          },
        ])}
      />

      <div className="min-h-svh">
        <PageHeading>
          <PageHeadingTagline>{t("tagline")}</PageHeadingTagline>
          <PageHeadingTitle>{t("heading")}</PageHeadingTitle>
          <PageHeadingDescription>{t("description")}</PageHeadingDescription>
        </PageHeading>

        <div className="h-4" />

        <dl className="screen-line-top screen-line-bottom grid auto-cols-fr grid-flow-col divide-x divide-line">
          <InsightsField label={t("period")}>
            <Suspense fallback={<Skeleton className="my-0.5 h-4 w-36" />}>
              <InsightsDateRange />
            </Suspense>
          </InsightsField>

          <InsightsField label={t("source")}>
            <a
              href="https://openpanel.dev"
              className="link-underline"
              target="_blank"
              rel="noopener"
            >
              OpenPanel
            </a>
          </InsightsField>
        </dl>

        <div className="h-4" />
        <div className="screen-line-bottom h-px" />

        <Suspense fallback={<InsightsContentSkeleton />}>
          <InsightsContent />
        </Suspense>

        <div className="screen-line-top h-4" />
      </div>
    </>
  )
}

/** Plotted days, so the range matches the first and last points on the chart. */
async function InsightsDateRange() {
  const locale = toFormatLocale(await getLocale())
  const data = await getInsights()
  const range = data ? getPlottedRange(data.series) : null

  if (range === null) {
    return null
  }

  return (
    <>
      <time dateTime={format(range.start, "yyyy-MM-dd")}>
        {formatDate(
          range.start,
          locale,
          range.start.getFullYear() === range.end.getFullYear()
            ? { month: "short", day: "numeric" }
            : { year: "numeric", month: "short", day: "numeric" }
        )}
      </time>
      {" – "}
      <time dateTime={format(range.end, "yyyy-MM-dd")}>
        {formatDate(range.end, locale)}
      </time>
    </>
  )
}

function InsightsField({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex min-w-0 flex-col gap-1 p-4 pt-3">
      <dt className="text-[0.625rem]/4 font-medium tracking-wider text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="text-sm/none">{children}</dd>
    </div>
  )
}

async function InsightsContent() {
  const t = await getTranslations("insights")
  const data = await getInsights()

  if (data === null) {
    return (
      <div className="grid aspect-2/1 w-full place-content-center sm:aspect-3/1">
        <p className="text-muted-foreground">{t("empty.title")}</p>
        <p className="mt-1 text-sm text-muted-foreground">
          {t("empty.description")}
        </p>
      </div>
    )
  }

  return (
    <>
      <InsightsMetrics summary={data.summary} />

      <SectionDivider className="pt-0 screen-line-top-none" />
      <InsightsChart series={data.series} />

      {data.topPages.length > 0 && (
        <>
          <SectionDivider />
          <InsightsTopPages pages={data.topPages} />
        </>
      )}
    </>
  )
}

function InsightsContentSkeleton() {
  return (
    <>
      <InsightsMetricsSkeleton />
      <SectionDivider className="pt-0 screen-line-top-none" />
      <InsightsChartSkeleton />
      <SectionDivider />
      <InsightsTopPagesSkeleton />
    </>
  )
}

function SectionDivider({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "screen-line-top screen-line-bottom py-px before:z-1",
        className
      )}
    >
      <div className="stripe-divider" />
    </div>
  )
}
