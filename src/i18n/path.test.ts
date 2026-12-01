import { describe, expect, it } from "vitest"

import {
  getFeatureRedirect,
  hasLocalePrefix,
  isNonLocalizedPath,
  localizedPath,
  stripLocalePrefix,
} from "./path"

describe("stripLocalePrefix", () => {
  it("keeps unprefixed Chinese routes", () => {
    expect(stripLocalePrefix("/craft")).toEqual({
      locale: "zh",
      pathname: "/craft",
    })
  })

  it("strips the English prefix", () => {
    expect(stripLocalePrefix("/en/blocks")).toEqual({
      locale: "en",
      pathname: "/blocks",
    })
  })

  it("treats /en as the English home page", () => {
    expect(stripLocalePrefix("/en")).toEqual({
      locale: "en",
      pathname: "/",
    })
  })

  it("preserves nested paths and query-like pathname suffixes", () => {
    expect(stripLocalePrefix("/en/blocks/marketing/hero-01")).toEqual({
      locale: "en",
      pathname: "/blocks/marketing/hero-01",
    })
  })
})

describe("getFeatureRedirect", () => {
  it("redirects disabled Chinese routes to the Chinese home page", () => {
    expect(getFeatureRedirect("/components")).toBe("/")
  })

  it("redirects disabled English routes to the English home page", () => {
    expect(getFeatureRedirect("/en/components")).toBe("/en")
  })

  it("keeps enabled Chinese routes available", () => {
    expect(getFeatureRedirect("/blocks")).toBeNull()
  })

  it("keeps enabled English routes available", () => {
    expect(getFeatureRedirect("/en/blocks")).toBeNull()
  })

  it("applies feature checks to Markdown routes", () => {
    expect(getFeatureRedirect("/en/components.md")).toBe("/en")
  })

  it("uses a stored English preference for unprefixed disabled routes", () => {
    expect(getFeatureRedirect("/components", "en")).toBe("/en")
  })
})

describe("hasLocalePrefix", () => {
  it("detects explicit locale prefixes", () => {
    expect(hasLocalePrefix("/en/blocks")).toBe(true)
    expect(hasLocalePrefix("/blocks")).toBe(false)
    expect(hasLocalePrefix("/english")).toBe(false)
  })
})

describe("localizedPath", () => {
  it("keeps Chinese routes unprefixed", () => {
    expect(localizedPath("zh", "/")).toBe("/")
    expect(localizedPath("zh", "/bookmarks")).toBe("/bookmarks")
  })

  it("prefixes English routes", () => {
    expect(localizedPath("en", "/")).toBe("/en")
    expect(localizedPath("en", "/bookmarks")).toBe("/en/bookmarks")
    expect(localizedPath("en", "/blocks/marketing/hero-01")).toBe(
      "/en/blocks/marketing/hero-01"
    )
  })

  it("does not duplicate an English prefix", () => {
    expect(localizedPath("en", "/en")).toBe("/en")
    expect(localizedPath("en", "/en/blocks")).toBe("/en/blocks")
  })
})

describe("non-localized routes", () => {
  it("keeps root handlers outside locale middleware", () => {
    expect(isNonLocalizedPath("/vcard")).toBe(true)
    expect(isNonLocalizedPath("/rss")).toBe(true)
    expect(isNonLocalizedPath("/registry/rss")).toBe(true)
    expect(isNonLocalizedPath("/blog/rss")).toBe(true)
    expect(isNonLocalizedPath("/blocks/rss")).toBe(true)
    expect(isNonLocalizedPath("/craft")).toBe(false)
  })
})
