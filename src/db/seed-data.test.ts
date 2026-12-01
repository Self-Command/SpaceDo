import { describe, expect, it } from "vitest"

import {
  seedBookmarks,
  seedEducation,
  seedExperiences,
  seedPosts,
  seedProfile,
  seedProjects,
  seedSocialLinks,
  seedTechCategories,
} from "./seed-data"

describe("SpaceDo seed data", () => {
  it("contains the current SpaceDo profile without source personal data", () => {
    expect(seedProfile.displayName).toBe("BY9700")
    expect(seedProfile.email).toBe("hualuo9700@gmail.com")
    expect(seedProfile.timeZone).toBe("Asia/Shanghai")
    expect(JSON.stringify(seedProfile)).not.toContain("mehmetsahin")
  })

  it("seeds the complete current portfolio collections", () => {
    expect(seedSocialLinks.map((item) => item.platform)).toEqual(
      expect.arrayContaining(["github", "x", "bilibili"])
    )
    expect(seedExperiences.length).toBeGreaterThan(0)
    expect(seedExperiences.every((item) => item.seedKey)).toBe(true)
    expect(
      seedExperiences.every((item) =>
        item.positions.every((position) => position.seedKey)
      )
    ).toBe(true)
    expect(seedProjects.map((item) => item.title)).toContain("SpaceDo")
    expect(seedProjects.every((item) => item.seedKey)).toBe(true)
    expect(seedTechCategories.length).toBeGreaterThan(0)
    expect(seedEducation).toEqual([])
    expect(seedBookmarks).toEqual([])
  })

  it("uses database month and date formats", () => {
    for (const experience of seedExperiences) {
      for (const position of experience.positions) {
        expect(position.startDate).toMatch(/^\d{4}-\d{2}$/)
        if (position.endDate) {
          expect(position.endDate).toMatch(/^\d{4}-\d{2}$/)
        }
      }
    }

    for (const project of seedProjects) {
      expect(project.startDate).toMatch(/^\d{4}-\d{2}$/)
      if (project.endDate) expect(project.endDate).toMatch(/^\d{4}-\d{2}$/)
    }
  })

  it("keeps every seeded post translation inside its locale", () => {
    for (const post of seedPosts) {
      for (const translation of post.translations) {
        expect(["zh", "en"]).toContain(translation.locale)
        expect(translation.status).toBe("published")
      }
    }
  })
})
