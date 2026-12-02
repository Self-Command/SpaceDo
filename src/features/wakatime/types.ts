import type { WakatimeRange } from "./lib/ranges"

export type WakatimeBreakdownItem = {
  name: string
  totalSeconds: number
  percent: number
  text: string
}

export type WakatimePeriod = {
  start: string | null
  end: string | null
  timezone: string | null
}

export type WakatimeBestDay = {
  date: string
  totalSeconds: number
  text: string
}

export type WakatimeSnapshot = {
  rangeKey: WakatimeRange
  period: WakatimePeriod
  totalSeconds: number
  humanReadableTotal: string
  dailyAverage: number
  humanReadableDailyAverage: string
  isUpToDate: boolean
  languages: WakatimeBreakdownItem[]
  projects: WakatimeBreakdownItem[]
  editors: WakatimeBreakdownItem[]
  operatingSystems: WakatimeBreakdownItem[]
  categories: WakatimeBreakdownItem[]
  bestDay: WakatimeBestDay | null
}

export type WakatimeFetchResult =
  | { status: "ok"; snapshot: WakatimeSnapshot }
  | { status: "not-configured" }
  | { status: "disabled" }
  | { status: "upstream-error"; statusCode?: number }
