import { describe, expect, it, vi } from "vitest"

import { getPageSeo } from "@/features/page-text/data/queries"

import {
  getPublicBlogPosts,
  getPublicContentSnapshot,
  getPublicPageText,
} from "./public-content"

vi.mock("next/cache", () => ({
  unstable_cache: (fn: () => unknown) => fn,
}))

const describeWithDatabase = process.env.DATABASE_URL ? describe : describe.skip

describeWithDatabase("seeded public content", () => {
  it("serves the seeded SpaceDo portfolio from Postgres", async () => {
    const content = await getPublicContentSnapshot("zh")

    expect(content.profile.displayName).toBe("BY9700")
    expect(content.experiences.length).toBeGreaterThan(0)
    expect(content.projects.map((item) => item.title)).toContain("SpaceDo")
    expect(content.techStack.length).toBeGreaterThan(0)
    expect(content.socialLinks.map((item) => item.platform)).toContain("github")
  })

  it("reads published blog rows through the same adapter", async () => {
    await expect(getPublicBlogPosts("zh")).resolves.toEqual(expect.any(Array))
  })

  it("reads page text defaults for the requested locale", async () => {
    await expect(getPageSeo("home", "zh")).resolves.toHaveProperty(
      "title",
      "BY9700 – 独立开发者"
    )
    const home = await getPublicPageText("home", "zh")

    expect(home?.title).toContain("BY9700")
  })
})
