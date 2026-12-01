import { describe, expect, it } from "vitest"

import { resolveSoundDefault, toggleSoundEnabled } from "./use-sound-enabled"

describe("sound preference", () => {
  it("defaults to enabled unless the public switch is exactly false", () => {
    expect(resolveSoundDefault(undefined)).toBe(true)
    expect(resolveSoundDefault("true")).toBe(true)
    expect(resolveSoundDefault("false")).toBe(false)
  })

  it("toggles the persisted preference", () => {
    expect(toggleSoundEnabled(true)).toBe(false)
    expect(toggleSoundEnabled(false)).toBe(true)
  })
})
