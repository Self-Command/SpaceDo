import { describe, expect, it } from "vitest"

import {
  areHomeSectionsJoined,
  HOME_SECTIONS,
  resolveHomeSectionLayout,
  type HomeSectionId,
} from "./home-sections"

describe("resolveHomeSectionLayout", () => {
  it("keeps every section visible by default", () => {
    const layout = resolveHomeSectionLayout({})

    expect(layout.map((section) => section.id)).toEqual(
      HOME_SECTIONS.map((section) => section.id)
    )
    expect(layout.every((section) => section.visible)).toBe(true)
  })

  it("uses the saved order and keeps every section", () => {
    const preferred = ["projects", "hello"] as const
    const layout = resolveHomeSectionLayout({
      order: [
        ...preferred,
        ...HOME_SECTIONS.map((section) => section.id).filter(
          (id) => !preferred.includes(id as (typeof preferred)[number])
        ),
        "unknown",
      ],
    })

    expect(layout.slice(0, 2).map((section) => section.id)).toEqual(preferred)
    expect(layout.map((section) => section.id)).toContain("numbers")
    expect(layout.map((section) => section.id)).not.toContain("unknown")
  })

  it("places newly introduced sections near their defaults for old settings", () => {
    const newSections = new Set([
      "profileHeader",
      "overview",
      "socialLinks",
      "githubContributions",
    ])
    const oldOrder = HOME_SECTIONS.map((section) => section.id).filter(
      (id) => !newSections.has(id)
    )
    const layout = resolveHomeSectionLayout({ order: oldOrder })

    expect(layout.slice(0, 4).map((section) => section.id)).toEqual([
      "profileHeader",
      "overview",
      "socialLinks",
      "githubContributions",
    ])
    expect(layout.slice(4).map((section) => section.id)).toEqual(oldOrder)
  })

  it("can return hidden rows for the admin editor", () => {
    const visible = resolveHomeSectionLayout({ blog: false })
    const admin = resolveHomeSectionLayout({ blog: false }, true)

    expect(visible.map((section) => section.id)).not.toContain("blog")
    expect(admin.find((section) => section.id === "blog")?.visible).toBe(false)
  })

  it("keeps the intro sections joined by default", () => {
    const layout = resolveHomeSectionLayout({})
    const next = (id: string) =>
      layout[layout.findIndex((section) => section.id === id) + 1]?.id

    expect(areHomeSectionsJoined("profileHeader", next("profileHeader")!)).toBe(
      false
    )
    expect(areHomeSectionsJoined("overview", next("overview")!)).toBe(true)
    expect(areHomeSectionsJoined("socialLinks", next("socialLinks")!)).toBe(
      true
    )
    expect(
      areHomeSectionsJoined("githubContributions", next("githubContributions")!)
    ).toBe(false)
  })

  it("restores a separator when a joined block is hidden", () => {
    const layout = resolveHomeSectionLayout({ githubContributions: false })
    const socialIndex = layout.findIndex(
      (section) => section.id === "socialLinks"
    )

    expect(layout[socialIndex + 1]?.id).toBe("hello")
    expect(areHomeSectionsJoined("socialLinks", "hello")).toBe(false)
  })

  it("calculates boundaries after moving an intro block", () => {
    const order: HomeSectionId[] = HOME_SECTIONS.map(
      (section) => section.id
    ).filter((id) => id !== "overview")
    order.push("overview")
    const layout = resolveHomeSectionLayout({ order })
    const index = layout.findIndex((section) => section.id === "overview")

    expect(layout[index - 1]?.id).toBe("sponsors")
    expect(areHomeSectionsJoined(layout[index - 1]!.id, "overview")).toBe(false)
    expect(layout[index + 1]).toBeUndefined()
  })
})
