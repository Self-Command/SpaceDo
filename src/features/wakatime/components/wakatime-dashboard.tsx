import type { Route } from "next"
import Link from "next/link"
import { localizedPath } from "@/i18n/path"
import {
  formatDate,
  formatDuration,
  formatNumber,
  type FormatLocale,
} from "@/utils/format"
import { getTranslations } from "next-intl/server"

import {
  Panel,
  PanelContent,
  PanelDescription,
  PanelHeader,
  PanelTitle,
} from "@/features/portfolio/components/panel"

import type { WakatimeRange } from "../lib/ranges"
import { WAKATIME_RANGES } from "../lib/ranges"
import type { WakatimeBreakdownItem, WakatimeSnapshot } from "../types"

const RANGE_LABEL_KEYS = {
  last_7_days: "range.last_7_days",
  last_30_days: "range.last_30_days",
  last_6_months: "range.last_6_months",
  last_year: "range.last_year",
  all_time: "range.all_time",
} as const

export async function WakatimeRangeSelector({
  locale,
  selected,
}: {
  locale: FormatLocale
  selected: WakatimeRange
}) {
  const t = await getTranslations("wakatime")

  return (
    <nav
      aria-label={t("range.label")}
      className="screen-line-top screen-line-bottom flex overflow-x-auto border-x border-x-line"
    >
      {WAKATIME_RANGES.map((range) => (
        <Link
          key={range}
          href={localizedPath(locale, `/stats?range=${range}`) as Route}
          aria-current={selected === range ? "page" : undefined}
          className="min-w-0 flex-1 border-r border-line px-4 py-3 text-center text-sm/none whitespace-nowrap text-muted-foreground transition-colors last:border-r-0 hover:bg-accent-muted hover:text-foreground aria-[current=page]:bg-accent aria-[current=page]:font-medium aria-[current=page]:text-foreground"
        >
          {t(RANGE_LABEL_KEYS[range])}
        </Link>
      ))}
    </nav>
  )
}

export async function WakatimeDashboard({
  locale,
  snapshot,
}: {
  locale: FormatLocale
  snapshot: WakatimeSnapshot
}) {
  const t = await getTranslations("wakatime")
  const period =
    snapshot.period.start && snapshot.period.end
      ? `${formatDate(snapshot.period.start, locale)} – ${formatDate(snapshot.period.end, locale)}`
      : t("notPublished")

  return (
    <div className="space-y-4">
      <dl className="screen-line-top screen-line-bottom grid border-x border-x-line sm:grid-cols-3">
        <Metric label={t("metrics.totalTime")}>
          {formatDuration(snapshot.totalSeconds, locale)}
        </Metric>
        <Metric label={t("metrics.dailyAverage")}>
          {formatDuration(snapshot.dailyAverage, locale)}
        </Metric>
        <Metric label={t("metrics.bestDay")}>
          {snapshot.bestDay
            ? formatDuration(snapshot.bestDay.totalSeconds, locale)
            : t("notPublished")}
        </Metric>
      </dl>

      <Panel>
        <PanelHeader>
          <PanelTitle>{t("breakdown.title")}</PanelTitle>
          <PanelDescription>{period}</PanelDescription>
        </PanelHeader>
        <PanelContent>
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <BreakdownList
              title={t("breakdown.languages")}
              items={snapshot.languages}
              locale={locale}
              empty={t("breakdown.empty")}
            />
            <BreakdownList
              title={t("breakdown.projects")}
              items={snapshot.projects}
              locale={locale}
              empty={t("breakdown.empty")}
            />
            <BreakdownList
              title={t("breakdown.editors")}
              items={snapshot.editors}
              locale={locale}
              empty={t("breakdown.empty")}
            />
            <BreakdownList
              title={t("breakdown.operatingSystems")}
              items={snapshot.operatingSystems}
              locale={locale}
              empty={t("breakdown.empty")}
            />
            <BreakdownList
              title={t("breakdown.categories")}
              items={snapshot.categories}
              locale={locale}
              empty={t("breakdown.empty")}
            />
          </div>
        </PanelContent>
      </Panel>

      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-muted-foreground">
        <span>
          {t("source")}:{" "}
          <a
            className="link-underline"
            href="https://wakatime.com"
            target="_blank"
            rel="noopener"
          >
            {t("sourceName")}
          </a>
        </span>
        <span>{period}</span>
      </div>
    </div>
  )
}

export async function WakatimeUnavailable({
  reason,
}: {
  reason: "disabled" | "not-configured" | "upstream-error"
}) {
  const t = await getTranslations("wakatime")
  const title =
    reason === "disabled"
      ? t("status.disabledTitle")
      : reason === "not-configured"
        ? t("status.notConfiguredTitle")
        : t("status.upstreamErrorTitle")
  const description =
    reason === "disabled"
      ? t("status.disabledDescription")
      : reason === "not-configured"
        ? t("status.notConfiguredDescription")
        : t("status.upstreamErrorDescription")

  return (
    <Panel>
      <PanelHeader>
        <PanelTitle>{title}</PanelTitle>
      </PanelHeader>
      <PanelContent>
        <p className="max-w-xl text-sm text-muted-foreground">{description}</p>
      </PanelContent>
    </Panel>
  )
}

function Metric({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="flex flex-col gap-1 border-b border-line p-4 last:border-b-0 sm:border-r sm:border-b-0 sm:last:border-r-0">
      <dt className="text-[0.625rem]/4 font-medium tracking-wider text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="font-mono text-2xl/none font-medium">{children}</dd>
    </div>
  )
}

function BreakdownList({
  title,
  items,
  locale,
  empty,
}: {
  title: string
  items: WakatimeBreakdownItem[]
  locale: FormatLocale
  empty: string
}) {
  if (items.length === 0) {
    return (
      <section>
        <h3 className="font-mono text-sm font-medium">{title}</h3>
        <p className="mt-3 text-sm text-muted-foreground">{empty}</p>
      </section>
    )
  }

  return (
    <section>
      <h3 className="font-mono text-sm font-medium">{title}</h3>
      <ul className="mt-3 space-y-3">
        {items.slice(0, 5).map((item) => (
          <li key={item.name} className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-3 font-mono text-xs">
              <span className="truncate">{item.name}</span>
              <span className="shrink-0 text-muted-foreground">
                {formatNumber(Math.round(item.percent), locale)}%
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-foreground/80"
                style={{
                  width: `${Math.max(0, Math.min(100, item.percent))}%`,
                }}
              />
            </div>
            <div className="text-[0.6875rem] text-muted-foreground">
              {formatDuration(item.totalSeconds, locale)}
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
