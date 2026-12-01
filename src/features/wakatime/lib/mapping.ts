import type { WakatimeBreakdownItem, WakatimeSnapshot } from "../types"
import type { WakatimeRange } from "./ranges"

type RawBreakdownItem = {
  name?: unknown
  total_seconds?: unknown
  percent?: unknown
  text?: unknown
}

type RawWakatimeData = {
  total_seconds?: unknown
  human_readable_total?: unknown
  daily_average?: unknown
  human_readable_daily_average?: unknown
  is_up_to_date?: unknown
  range?: {
    start?: unknown
    end?: unknown
    timezone?: unknown
  } | null
  languages?: unknown
  projects?: unknown
  editors?: unknown
  operating_systems?: unknown
  categories?: unknown
  best_day?: {
    date?: unknown
    total_seconds?: unknown
    text?: unknown
  } | null
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null
}

function stringOrNull(value: unknown) {
  return typeof value === "string" ? value : null
}

function numberOrZero(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : 0
}

function mapBreakdown(value: unknown): WakatimeBreakdownItem[] {
  if (!Array.isArray(value)) return []

  return value.flatMap((item) => {
    if (!isRecord(item)) return []
    const entry = item as RawBreakdownItem
    if (typeof entry.name !== "string") return []

    return [
      {
        name: entry.name,
        totalSeconds: numberOrZero(entry.total_seconds),
        percent: numberOrZero(entry.percent),
        text: typeof entry.text === "string" ? entry.text : "",
      },
    ]
  })
}

export function mapWakatimeResponse(
  raw: unknown,
  rangeKey: WakatimeRange = "last_7_days"
): WakatimeSnapshot | null {
  if (!isRecord(raw) || !isRecord(raw.data)) return null

  const data = raw.data as RawWakatimeData
  if (typeof data.total_seconds !== "number") return null

  const period = isRecord(data.range) ? data.range : {}
  const bestDayData = isRecord(data.best_day) ? data.best_day : null

  return {
    rangeKey,
    period: {
      start: stringOrNull(period.start),
      end: stringOrNull(period.end),
      timezone: stringOrNull(period.timezone),
    },
    totalSeconds: numberOrZero(data.total_seconds),
    humanReadableTotal:
      typeof data.human_readable_total === "string"
        ? data.human_readable_total
        : "",
    dailyAverage: numberOrZero(data.daily_average),
    humanReadableDailyAverage:
      typeof data.human_readable_daily_average === "string"
        ? data.human_readable_daily_average
        : "",
    isUpToDate: data.is_up_to_date === true,
    languages: mapBreakdown(data.languages),
    projects: mapBreakdown(data.projects),
    editors: mapBreakdown(data.editors),
    operatingSystems: mapBreakdown(data.operating_systems),
    categories: mapBreakdown(data.categories),
    bestDay:
      bestDayData && typeof bestDayData.date === "string"
        ? {
            date: bestDayData.date,
            totalSeconds: numberOrZero(bestDayData.total_seconds),
            text: typeof bestDayData.text === "string" ? bestDayData.text : "",
          }
        : null,
  }
}
