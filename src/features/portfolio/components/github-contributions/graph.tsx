"use client"

import { use } from "react"
import { formatDate, toFormatLocale } from "@/utils/format"
import { LoaderIcon } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import type { Activity } from "@/registry/components/contribution-graph"
import {
  ContributionGraph,
  ContributionGraphBlock,
  ContributionGraphCalendar,
  ContributionGraphFooter,
  ContributionGraphLegend,
  ContributionGraphTotalCount,
} from "@/registry/components/contribution-graph"
import { SOCIAL } from "@/features/portfolio/data/social-links"

export function GitHubContributionGraph({
  contributions,
}: {
  contributions: Promise<Activity[]>
}) {
  const locale = useLocale()
  const t = useTranslations("home")
  const formatLocale = toFormatLocale(locale)
  const data = use(contributions)

  if (data.length === 0) {
    return null
  }

  return (
    <figure>
      <ContributionGraph
        className="mx-auto gap-4 py-4"
        data={data}
        blockSize={12}
        blockMargin={2}
        blockRadius={0}
        aria-label={t("contributions.aria")}
        labels={{
          months: Array.from({ length: 12 }, (_, month) =>
            new Intl.DateTimeFormat(locale, { month: "short" }).format(
              new Date(2024, month, 1)
            )
          ),
          weekdays: Array.from({ length: 7 }, (_, day) =>
            new Intl.DateTimeFormat(locale, { weekday: "short" }).format(
              new Date(2024, 0, 7 + day)
            )
          ),
          legend: {
            less: t("legend.less"),
            more: t("legend.more"),
          },
        }}
      >
        <ContributionGraphCalendar
          className="px-4 **:data-[slot=month-labels]:text-muted-foreground"
          title={t("contributions.calendar")}
          aria-hidden
        >
          {({ activity, dayIndex, weekIndex }) => (
            <Tooltip>
              <TooltipTrigger
                render={
                  <g>
                    <ContributionGraphBlock
                      activity={activity}
                      dayIndex={dayIndex}
                      weekIndex={weekIndex}
                    />
                  </g>
                }
              />
              <TooltipContent className="font-sans">
                <p>
                  {t("contributions.day", {
                    count: activity.count,
                    date: formatDate(activity.date, formatLocale, {
                      year: "numeric",
                      month: "short",
                      day: "numeric",
                    }),
                  })}
                </p>
              </TooltipContent>
            </Tooltip>
          )}
        </ContributionGraphCalendar>

        <ContributionGraphFooter className="px-4 text-sm">
          <ContributionGraphTotalCount>
            {({ totalCount }) => (
              <figcaption className="text-pretty text-muted-foreground tabular-nums">
                {t("contributions.summary", {
                  count: totalCount,
                  start: formatDate(data[0].date, formatLocale, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  }),
                  end: formatDate(data[data.length - 1].date, formatLocale, {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  }),
                })}{" "}
                <a
                  href={SOCIAL.github.href}
                  className="link-underline"
                  target="_blank"
                  rel="noopener"
                >
                  {t("contributions.source")}
                </a>
                .
              </figcaption>
            )}
          </ContributionGraphTotalCount>

          <ContributionGraphLegend aria-hidden />
        </ContributionGraphFooter>
      </ContributionGraph>
    </figure>
  )
}

export function GitHubContributionFallback() {
  return (
    <div className="flex h-45 w-full items-center justify-center">
      <LoaderIcon className="animate-spin text-muted-foreground" />
    </div>
  )
}
