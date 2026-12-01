import { describe, expect, it } from "vitest"

import { getBlockCategoryLabel, getBlockCopy } from "./block-copy"

const blockNames = [
  "blog-01",
  "blog-02",
  "experience-01",
  "hero-01",
  "login-01",
  "metrics-01",
  "not-found-01",
  "social-links-01",
  "social-proof-01",
  "social-proof-02",
  "team-01",
  "tech-stack-01",
  "testimonials-01",
  "testimonials-02",
] as const

describe("getBlockCopy", () => {
  it("resolves localized copy for every registry block", () => {
    for (const name of blockNames) {
      expect(getBlockCopy((key) => key, name)).toEqual({
        title: `items.${name}.title`,
        description: `items.${name}.description`,
      })
    }
  })

  it("returns undefined for an unknown block", () => {
    expect(getBlockCopy((key) => key, "unknown")).toBeUndefined()
  })
})

describe("getBlockCategoryLabel", () => {
  it("resolves every visible category", () => {
    expect(getBlockCategoryLabel((key) => key, "marketing")).toBe(
      "categories.marketing"
    )
    expect(getBlockCategoryLabel((key) => key, "application")).toBe(
      "categories.application"
    )
    expect(getBlockCategoryLabel((key) => key, "ecommerce")).toBe(
      "categories.ecommerce"
    )
  })

  it("returns undefined for an unknown category", () => {
    expect(getBlockCategoryLabel((key) => key, "unknown")).toBeUndefined()
  })
})
