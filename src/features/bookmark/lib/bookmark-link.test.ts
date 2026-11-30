import { describe, expect, it } from "vitest"

import { getBookmarkExternalHref } from "./bookmark-link"

describe("getBookmarkExternalHref", () => {
  it("appends utm_source", () => {
    expect(getBookmarkExternalHref("https://www.spacedo.org/page")).toBe(
      "https://www.spacedo.org/page?utm_source=www.spacedo.org"
    )
  })

  it("preserves params already on the url", () => {
    const href = getBookmarkExternalHref("https://www.spacedo.org?atp=example")

    expect(href).toContain("atp=example")
    expect(href).toContain("utm_source=www.spacedo.org")
    expect(href.indexOf("atp=example")).toBeLessThan(
      href.indexOf("utm_source=www.spacedo.org")
    )
  })

  it("returns invalid urls unchanged", () => {
    expect(getBookmarkExternalHref("not a url")).toBe("not a url")
  })
})
