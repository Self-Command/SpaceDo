import { formatNumber, getDurationParts, toFormatLocale } from "@/utils/format"
import { getLocale, getTranslations } from "next-intl/server"

import { cn } from "@/lib/utils"
import { Skeleton } from "@/components/ui/skeleton"
import type { InsightsSummary } from "@/features/portfolio/data/insights"

export async function InsightsMetrics({
  summary,
}: {
  summary: InsightsSummary
}) {
  const t = await getTranslations("insights")
  const locale = toFormatLocale(await getLocale())
  const duration = getDurationParts(summary.avg_session_duration)
  const durationParts = [
    duration.hours > 0
      ? t("duration.hours", { hours: formatNumber(duration.hours, locale) })
      : null,
    duration.minutes > 0
      ? t("duration.minutes", {
          minutes: formatNumber(duration.minutes, locale),
        })
      : null,
    duration.seconds > 0
      ? t("duration.seconds", {
          seconds: formatNumber(duration.seconds, locale),
        })
      : null,
  ].filter((part): part is string => part !== null)

  return (
    <div className="relative">
      <div className="pointer-events-none absolute inset-0 -z-1 grid grid-cols-2 md:grid-cols-4">
        <div className="border-r border-line" />
        <div className="border-r border-line max-md:hidden" />
        <div className="border-r border-line max-md:hidden" />
      </div>

      <dl className="grid grid-cols-2 md:grid-cols-4">
        <Metric>
          <MetricLabel>{t("metrics.uniqueVisitors")}</MetricLabel>
          <MetricValue>
            {formatNumber(summary.unique_visitors, locale)}
          </MetricValue>
        </Metric>

        <Metric>
          <MetricLabel>{t("metrics.pageViews")}</MetricLabel>
          <MetricValue>
            {formatNumber(summary.total_screen_views, locale)}
          </MetricValue>
        </Metric>

        <Metric>
          <MetricLabel>{t("metrics.pagesPerSession")}</MetricLabel>
          <MetricValue>
            {formatNumber(
              Math.round(summary.views_per_session * 10) / 10,
              locale
            )}
          </MetricValue>
        </Metric>

        <Metric>
          <MetricLabel>{t("metrics.sessionDuration")}</MetricLabel>
          <MetricValue>
            {durationParts.length > 0
              ? durationParts.join(" ")
              : t("duration.zero")}
          </MetricValue>
        </Metric>
      </dl>
    </div>
  )
}

function Metric({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="metric"
      className={cn(
        // `justify-between` keeps values aligned across a row when a label
        // wraps to two lines in a narrow column.
        "flex flex-col justify-between gap-1 p-4 pt-3",
        "max-sm:nth-[2n+1]:screen-line-bottom sm:nth-[3n+1]:screen-line-bottom",
        className
      )}
      {...props}
    />
  )
}

function MetricLabel({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <dt
      data-slot="metric-label"
      className={cn(
        "text-[0.625rem]/4 font-medium tracking-wider text-muted-foreground uppercase",
        className
      )}
      {...props}
    />
  )
}

function MetricValue({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <dd
      data-slot="metric-value"
      className={cn("font-mono text-xl/none font-medium", className)}
      {...props}
    />
  )
}

/** Bar heights match the label (`text-[0.625rem]/4`) and value (`text-lg leading-none`). */
export function InsightsMetricsSkeleton() {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4" aria-hidden>
      {Array.from({ length: 4 }, (_, index) => (
        <div
          key={index}
          className={cn(
            "flex flex-col gap-1 p-4 pt-3",
            "max-sm:nth-[2n+1]:screen-line-bottom sm:nth-[3n+1]:screen-line-bottom"
          )}
        >
          <Skeleton className="h-4 w-16" />
          <Skeleton className="h-4.5 w-24" />
        </div>
      ))}
    </div>
  )
}
