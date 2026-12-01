import { messages } from "@/i18n/messages"
import { describe, expect, it, vi } from "vitest"

import {
  getPublicBlogPosts,
  getPublicProfile,
  isHomeSectionVisible,
  resolveOverviewJobs,
} from "./public-content"

vi.mock("@/lib/env", () => ({
  hasDatabaseUrl: () => false,
}))

describe("public content without a database", () => {
  it("keeps the Chinese and English static profiles separate", async () => {
    const [zh, en] = await Promise.all([
      getPublicProfile("zh"),
      getPublicProfile("en"),
    ])

    expect(zh.about).toBe(messages.zh.portfolio.user.about)
    expect(en.about).toBe(messages.en.portfolio.user.about)
    expect(en.address).toBe(messages.en.portfolio.user.address)
  })

  it("falls back to local blog content", async () => {
    const posts = await getPublicBlogPosts("zh")
    expect(Array.isArray(posts)).toBe(true)
  })

  it("only hides sections explicitly turned off", () => {
    expect(isHomeSectionVisible({}, "projects")).toBe(true)
    expect(isHomeSectionVisible({ projects: false }, "projects")).toBe(false)
  })

  it("keeps database overview jobs even when the list is empty", () => {
    const staticJobs = [
      {
        title: "Static",
        company: "Static",
        website: "",
      },
    ]

    expect(resolveOverviewJobs(staticJobs, [], true)).toEqual([])
    expect(resolveOverviewJobs(staticJobs, [], false)).toEqual(staticJobs)
  })
})
