import type { AppLocale } from "@/i18n/routing"
import { describe, expect, it } from "vitest"

import {
  getAllDocs,
  getComponentDocs,
  getDocBySlug,
} from "@/features/doc/data/documents"

describe("localized documents", () => {
  it("loads English and Chinese component docs independently", () => {
    const en = getComponentDocs("en")
    const zh = getComponentDocs("zh")

    expect(en).toHaveLength(51)
    expect(zh).toHaveLength(51)
    expect(en[0]?.slug).not.toBeUndefined()
    expect(zh[0]?.slug).not.toBeUndefined()
  })

  it("resolves the same slug to different localized titles", () => {
    const en = getDocBySlug("copy-button", "en")
    const zh = getDocBySlug("copy-button", "zh")

    expect(en?.metadata.title).toBe("Copy Button")
    expect(zh?.metadata.title).toBe("复制按钮")
    expect(en?.content).toContain("## Features")
    expect(zh?.content).toContain("## 功能")
  })

  it("does not share cached docs across locales", () => {
    const enFirst = getAllDocs("en")
    const zh = getAllDocs("zh")
    const enSecond = getAllDocs("en")

    expect(enFirst).toBe(enSecond)
    expect(enFirst).not.toBe(zh)
    expect(enFirst[0]?.metadata.title).not.toBe(zh[0]?.metadata.title)
  })

  it("rejects unsupported locales without exposing docs", () => {
    expect(() => getAllDocs("fr" as AppLocale)).toThrow(
      "Unsupported doc locale"
    )
  })
})
