import "server-only"

import { unstable_cache } from "next/cache"

import type { AnalyticsSettings } from "@/features/content/content-config"
import { getPublicIntegrations } from "@/features/content/site-config-content"

import { getContentConfig, PORTFOLIO_TAG } from "./queries"

type ISODateString = string

export type InsightsSummary = {
  unique_visitors: number
  total_screen_views: number
  views_per_session: number
  avg_session_duration: number
}

export type InsightsSeriesItem = {
  date: ISODateString
  total_screen_views: number
}

export type InsightsPage = {
  path: string
  pageviews: number
}

type DateRange = {
  startDate: ISODateString
  endDate: ISODateString
}

type OverviewResponse = DateRange & {
  summary: InsightsSummary
  series: InsightsSeriesItem[]
}

export type InsightsResponse = OverviewResponse & {
  topPages: InsightsPage[]
}

const TOP_PAGES_LIMIT = 10

async function fetchInsights<T>(
  endpoint: string,
  config: AnalyticsSettings,
  range?: DateRange,
  baseUrl = "https://api.openpanel.dev"
): Promise<T | null> {
  try {
    const projectId =
      config.openpanelProjectId.trim() || process.env.OPENPANEL_PROJECT_ID
    const clientId =
      config.openpanelClientId.trim() || process.env.OPENPANEL_CLIENT_ID
    const clientSecret =
      config.openpanelClientSecret.trim() || process.env.OPENPANEL_CLIENT_SECRET

    if (!projectId || !clientId || !clientSecret) return null

    const url = new URL(
      `${baseUrl.replace(/\/+$/, "")}/insights/${projectId}/${endpoint}`
    )

    if (range) {
      url.searchParams.set("startDate", range.startDate)
      url.searchParams.set("endDate", range.endDate)
    }

    const res = await fetch(url, {
      headers: {
        "openpanel-client-id": clientId,
        "openpanel-client-secret": clientSecret,
      },
    })

    if (!res.ok) {
      return null
    }

    return (await res.json()) as T
  } catch {
    return null
  }
}

/**
 * The range is required because `/pages` defaults to 7 days while `/overview`
 * defaults to 30. The endpoint ignores `limit` and ranks by sessions, so every
 * row comes back and is re-ranked by views here.
 */
async function fetchTopPages(
  range: DateRange,
  config: AnalyticsSettings,
  baseUrl?: string
): Promise<InsightsPage[]> {
  const pages = await fetchInsights<InsightsPage[]>(
    "pages",
    config,
    range,
    baseUrl
  )

  return (pages ?? [])
    .map(({ path, pageviews }) => ({ path, pageviews }))
    .sort((a, b) => b.pageviews - a.pageviews)
    .slice(0, TOP_PAGES_LIMIT)
}

export const getInsights = unstable_cache(
  async (): Promise<InsightsResponse | null> => {
    const [contentConfig, integrations] = await Promise.all([
      getContentConfig(),
      getPublicIntegrations(),
    ])
    const config = {
      ...contentConfig.analytics,
      openpanelProjectId:
        integrations.insights?.projectId ||
        contentConfig.analytics.openpanelProjectId,
    }
    if (
      !config.enabled ||
      !config.insightsEnabled ||
      integrations.insights?.enabled === false
    ) {
      return null
    }

    const overview = await fetchInsights<OverviewResponse>(
      "overview",
      config,
      undefined,
      integrations.insights?.endpoint
    )

    if (overview === null) {
      return null
    }

    return {
      ...overview,
      // The range is `[startDate, endDate)`, yet the series also includes
      // `endDate`: today, still partial, which ends the chart on a false drop.
      series: overview.series.filter(
        (item) => item.date.slice(0, 10) < overview.endDate
      ),
      topPages: config.showTopPages
        ? await fetchTopPages(overview, config, integrations.insights?.endpoint)
        : [],
    }
  },
  ["openpanel-insights"],
  { revalidate: 86400, tags: [PORTFOLIO_TAG] } // 1 day
)
