import { describe, expect, it } from "vitest"

import { isWakatimeConfigured } from "./config"

describe("isWakatimeConfigured", () => {
  it("requires a non-empty API key", () => {
    expect(isWakatimeConfigured("  ")).toBe(false)
    expect(isWakatimeConfigured("key")).toBe(true)
  })
})
