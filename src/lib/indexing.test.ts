import { describe, expect, it } from "vitest"

import { isNoindex } from "./indexing"

describe("isNoindex", () => {
  it("is true only for the literal true value", () => {
    expect(isNoindex({ SITE_NOINDEX: "true" })).toBe(true)
    expect(isNoindex({ SITE_NOINDEX: "false" })).toBe(false)
    expect(isNoindex({ SITE_NOINDEX: "1" })).toBe(false)
    expect(isNoindex({})).toBe(false)
  })
})
