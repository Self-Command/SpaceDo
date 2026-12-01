import { describe, expect, it } from "vitest"

import {
  getWakatimeRangeLabelKey,
  getWakatimeStatsUrl,
  isWakatimeRange,
  parseWakatimeRange,
  WAKATIME_RANGES,
} from "./ranges"

describe("WakaTime ranges", () => {
  it("accepts every supported range", () => {
    for (const range of WAKATIME_RANGES) {
      expect(isWakatimeRange(range)).toBe(true)
    }
  })

  it("falls back to the seven-day range for unknown query values", () => {
    expect(parseWakatimeRange(undefined)).toBe("last_7_days")
    expect(parseWakatimeRange("nope")).toBe("last_7_days")
    expect(parseWakatimeRange(["last_30_days", "last_year"])).toBe(
      "last_30_days"
    )
  })

  it("builds the WakaTime stats URL and the translation key", () => {
    expect(getWakatimeStatsUrl("last_6_months")).toBe(
      "https://api.wakatime.com/api/v1/users/current/stats/last_6_months"
    )
    expect(getWakatimeRangeLabelKey("all_time")).toBe("range.all_time")
  })
})
