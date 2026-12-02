import { describe, expect, it } from "vitest"

import { resolveMediaProvider } from "./provider"

describe("resolveMediaProvider", () => {
  it("keeps Strapi assets on the Strapi provider", () => {
    expect(resolveMediaProvider("strapi")).toBe("strapi")
  })

  it("treats legacy and unknown values as local", () => {
    expect(resolveMediaProvider(null)).toBe("local")
    expect(resolveMediaProvider("")).toBe("local")
    expect(resolveMediaProvider("other")).toBe("local")
  })
})
