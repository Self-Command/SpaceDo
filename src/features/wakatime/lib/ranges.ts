export const WAKATIME_RANGES = [
  "last_7_days",
  "last_30_days",
  "last_6_months",
  "last_year",
  "all_time",
] as const

export type WakatimeRange = (typeof WAKATIME_RANGES)[number]

export function isWakatimeRange(value: string): value is WakatimeRange {
  return (WAKATIME_RANGES as readonly string[]).includes(value)
}

export function parseWakatimeRange(
  value: string | string[] | null | undefined
): WakatimeRange {
  const candidate = Array.isArray(value) ? value[0] : value
  return candidate && isWakatimeRange(candidate) ? candidate : "last_7_days"
}

export function getWakatimeStatsUrl(range: WakatimeRange) {
  return `https://api.wakatime.com/api/v1/users/current/stats/${range}`
}

export function getWakatimeRangeLabelKey(range: WakatimeRange) {
  return `range.${range}` as const
}
