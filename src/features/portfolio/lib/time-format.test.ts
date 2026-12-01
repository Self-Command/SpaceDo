import { describe, expect, it } from "vitest"

import {
  formatClockOffset,
  getClockOrder,
  type ClockOffsetLabels,
} from "./time-format"

const zhLabels: ClockOffsetLabels = {
  same: "同一时间",
  aheadHours: "快 {hours} 小时",
  behindHours: "慢 {hours} 小时",
}

const enLabels: ClockOffsetLabels = {
  same: "same time",
  aheadHours: "{hours}h ahead",
  behindHours: "{hours}h behind",
}

describe("formatClockOffset", () => {
  it("formats Chinese ahead and behind offsets with the hour unit", () => {
    expect(formatClockOffset(zhLabels, 2, true)).toBe(" // 快 2 小时")
    expect(formatClockOffset(zhLabels, 1.5, false)).toBe(" // 慢 1 小时")
    expect(formatClockOffset(zhLabels, 0.5, true)).toBe(" // 同一时间")
  })

  it("formats English ahead and behind offsets", () => {
    expect(formatClockOffset(enLabels, 2, true)).toBe(" // 2h ahead")
    expect(formatClockOffset(enLabels, 1, false)).toBe(" // 1h behind")
    expect(formatClockOffset(enLabels, 0, false)).toBe(" // same time")
  })
})

describe("getClockOrder", () => {
  it("puts the Chinese day period before the time", () => {
    expect(getClockOrder("zh")).toBe("period-time")
  })

  it("puts the English day period after the time", () => {
    expect(getClockOrder("en")).toBe("time-period")
  })
})
