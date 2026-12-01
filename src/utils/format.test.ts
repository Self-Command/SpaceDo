import {
  formatCompactNumber,
  formatDate,
  formatDuration,
  formatNumber,
  getDateFnsLocale,
  getDurationParts,
  toFormatLocale,
} from "@/utils/format"
import { describe, expect, it } from "vitest"

describe("formatDuration", () => {
  it("formats hours, minutes and seconds", () => {
    expect(formatDuration(3661)).toBe("1h 1m 1s")
  })

  it("omits zero-valued units, including intermediate ones", () => {
    expect(formatDuration(3605)).toBe("1h 5s")
    expect(formatDuration(360)).toBe("6m")
  })

  it("rounds up across the minute boundary", () => {
    expect(formatDuration(59.6)).toBe("1m")
  })

  it("handles zero", () => {
    expect(formatDuration(0)).toBe("0s")
  })

  it("uses Chinese units when requested", () => {
    expect(formatDuration(3661, "zh")).toBe("1小时 1分钟 1秒")
    expect(formatDuration(0, "zh")).toBe("0秒")
  })
})

describe("getDurationParts", () => {
  it("returns locale-independent duration units", () => {
    expect(getDurationParts(3661)).toEqual({
      hours: 1,
      minutes: 1,
      seconds: 1,
    })
  })
})

describe("formatNumber", () => {
  it("uses Chinese number formatting by default", () => {
    expect(formatNumber(1234567)).toBe("1,234,567")
  })

  it("uses English number formatting when requested", () => {
    expect(formatNumber(1234567, "en")).toBe("1,234,567")
  })
})

describe("formatCompactNumber", () => {
  it("uses Chinese compact notation by default", () => {
    expect(formatCompactNumber(12000)).toBe("1.2万")
  })

  it("uses English compact notation when requested", () => {
    expect(formatCompactNumber(12000, "en")).toBe("12K")
  })
})

describe("formatDate", () => {
  const date = new Date(2026, 11, 1, 12)

  it("uses Chinese date formatting by default", () => {
    expect(formatDate(date)).toBe("2026年12月1日")
  })

  it("uses English date formatting when requested", () => {
    expect(formatDate(date, "en")).toBe("Dec 1, 2026")
  })

  it("returns an empty string for invalid dates", () => {
    expect(formatDate("not-a-date")).toBe("")
  })
})

describe("toFormatLocale", () => {
  it("normalizes any English locale to en", () => {
    expect(toFormatLocale("en-GB")).toBe("en")
  })

  it("falls back to Chinese for unsupported locales", () => {
    expect(toFormatLocale("zh-Hant")).toBe("zh")
    expect(toFormatLocale("fr-FR")).toBe("zh")
  })
})

describe("getDateFnsLocale", () => {
  it("returns the matching date-fns locale", () => {
    expect(getDateFnsLocale("zh").code).toBe("zh-CN")
    expect(getDateFnsLocale("en").code).toBe("en-US")
  })
})
