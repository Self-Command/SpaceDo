import { describe, expect, it } from "vitest"

import { mapWakatimeResponse } from "./mapping"

describe("mapWakatimeResponse", () => {
  it("maps the upstream response into the UI domain", () => {
    const snapshot = mapWakatimeResponse({
      data: {
        total_seconds: 7261,
        human_readable_total: "2 hrs 1 min",
        daily_average: 1037,
        human_readable_daily_average: "17 mins",
        is_up_to_date: true,
        range: {
          start: "2026-11-24T00:00:00Z",
          end: "2026-12-01T00:00:00Z",
          timezone: "Asia/Shanghai",
        },
        languages: [
          {
            name: "TypeScript",
            total_seconds: 5000,
            percent: 68.8,
            text: "1 hr 23 mins",
          },
        ],
        projects: [],
        editors: [],
        operating_systems: [],
        categories: [],
        best_day: {
          date: "2026-11-30",
          total_seconds: 3600,
          text: "1 hr",
        },
      },
    })

    expect(snapshot?.totalSeconds).toBe(7261)
    expect(snapshot?.languages[0]).toEqual({
      name: "TypeScript",
      totalSeconds: 5000,
      percent: 68.8,
      text: "1 hr 23 mins",
    })
    expect(snapshot?.period.start).toBe("2026-11-24T00:00:00Z")
  })

  it("rejects malformed responses", () => {
    expect(mapWakatimeResponse(null)).toBeNull()
    expect(mapWakatimeResponse({ data: null })).toBeNull()
  })
})
