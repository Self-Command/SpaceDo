import { describe, expect, it } from "vitest"

import { HOME_SECTIONS, resolveHomeSectionLayout } from "./home-sections"

describe("resolveHomeSectionLayout", () => {
  it("keeps every section visible by default", () => {
    const layout = resolveHomeSectionLayout({})

    expect(layout.map((section) => section.id)).toEqual(
      HOME_SECTIONS.map((section) => section.id)
    )
    expect(layout.every((section) => section.visible)).toBe(true)
  })

  it("uses the saved order and appends newly added sections", () => {
    const layout = resolveHomeSectionLayout({
      order: ["projects", "hello", "unknown"],
    })

    expect(layout.slice(0, 2).map((section) => section.id)).toEqual([
      "projects",
      "hello",
    ])
    expect(layout.map((section) => section.id)).toContain("numbers")
    expect(layout.map((section) => section.id)).not.toContain("unknown")
  })

  it("can return hidden rows for the admin editor", () => {
    const visible = resolveHomeSectionLayout({ blog: false })
    const admin = resolveHomeSectionLayout({ blog: false }, true)

    expect(visible.map((section) => section.id)).not.toContain("blog")
    expect(admin.find((section) => section.id === "blog")?.visible).toBe(false)
  })
})
