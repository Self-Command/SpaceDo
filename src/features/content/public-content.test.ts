import { describe, expect, it } from "vitest"

import { getPublicContentSnapshot, getPublicProfile } from "./public-content"

describe("public content locale fallback", () => {
  it("returns Chinese profile copy for the default locale", async () => {
    const profile = await getPublicProfile("zh")

    expect(profile.bio).toContain("独立开发者")
    expect(profile.taglines[0]).toBe("独立开发者。")
    expect(profile.about).toContain("平时把想法做成能用的东西")
    expect(profile.jobTitle).toBe("独立开发者")
  })

  it("returns English profile copy for English", async () => {
    const profile = await getPublicProfile("en")

    expect(profile.bio).toContain("Independent developer")
    expect(profile.taglines[0]).toBe("Independent developer.")
    expect(profile.about).toContain("Independent developer.")
    expect(profile.jobTitle).toBe("Independent developer")
  })

  it("uses the requested locale inside the snapshot", async () => {
    const snapshot = await getPublicContentSnapshot("en")

    expect(snapshot.profile.jobTitle).toBe("Independent developer")
  })
})
