import { describe, expect, it } from "vitest"

import { getSiteSeoDefault, SITE_SEO_FIELDS } from "./site"

function field(key: string) {
  const match = SITE_SEO_FIELDS.find((item) => item.key === key)
  if (!match) throw new Error(`Unknown field: ${key}`)
  return match
}

describe("site-wide page text defaults", () => {
  it("uses Chinese defaults for llms link descriptions", () => {
    expect(getSiteSeoDefault(field("llmsAbout"), "zh")).toBe(
      "关于我、技术栈和联系方式的一句话简介。"
    )
    expect(getSiteSeoDefault(field("llmsBlog"), "zh")).toBe(
      "全部博客文章，按发布时间从新到旧。"
    )
  })

  it("keeps English defaults for English", () => {
    expect(getSiteSeoDefault(field("llmsAbout"), "en")).toBe(
      "A quick intro to me, my tech stack, and how to connect."
    )
    expect(getSiteSeoDefault(field("llmsProjects"), "en")).toBe(
      "Selected projects."
    )
  })

  it("does not leak English prose into Chinese defaults", () => {
    for (const item of SITE_SEO_FIELDS) {
      if (!("defaults" in item) || !item.defaults?.zh) continue
      expect(getSiteSeoDefault(item, "zh")).not.toBe(item.default)
    }
  })

  it("provides non-empty defaults for site identity and icons", () => {
    for (const key of [
      "siteTitleZh",
      "siteTitleEn",
      "siteDescriptionZh",
      "siteDescriptionEn",
      "siteKeywordsZh",
      "siteKeywordsEn",
      "faviconUrl",
      "icon192Url",
      "icon512Url",
      "maskableUrl",
      "appleTouchUrl",
      "ogImageUrl",
      "ogFallbackUrl",
      "manifestThemeColor",
      "manifestBackgroundColor",
      "manifestLang",
      "robotsNoindex",
    ]) {
      expect(getSiteSeoDefault(field(key), "zh")).not.toBe("")
    }
  })

  it("marks every image URL field for the media library picker", () => {
    expect(
      SITE_SEO_FIELDS.filter(
        (item) => "control" in item && item.control === "media"
      ).map((item) => item.key)
    ).toEqual([
      "faviconUrl",
      "icon192Url",
      "icon512Url",
      "maskableUrl",
      "appleTouchUrl",
      "ogImageUrl",
      "ogFallbackUrl",
    ])
  })
})
