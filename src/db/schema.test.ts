import { describe, expect, it } from "vitest"

import * as schema from "./schema"

describe("database schema", () => {
  it("exports the normalized content tables", () => {
    expect(schema.mediaUsage).toBeDefined()
    expect(schema.experiencePosition).toBeDefined()
    expect(schema.bookmarkCategory).toBeDefined()
    expect(schema.postTranslation).toBeDefined()
    expect(schema.seoPage).toBeDefined()
    expect(schema.siteSettings).toBeDefined()
  })

  it("does not expose the removed JSON content table factory", () => {
    expect("contentTable" in schema).toBe(false)
  })
})
