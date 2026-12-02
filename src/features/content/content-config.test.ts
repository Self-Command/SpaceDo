import { describe, expect, it } from "vitest"

import { DEFAULT_CONTENT_CONFIG, mergeContentConfig } from "./content-config"

describe("mergeContentConfig", () => {
  it("returns complete defaults for an empty configuration", () => {
    expect(mergeContentConfig(null)).toEqual(DEFAULT_CONTENT_CONFIG)
  })

  it("merges a saved section without dropping other defaults", () => {
    const config = mergeContentConfig({
      chat: {
        model: "custom/model",
        maxSteps: 3,
      },
    })

    expect(config.chat.model).toBe("custom/model")
    expect(config.chat.endpoint).toBe(DEFAULT_CONTENT_CONFIG.chat.endpoint)
    expect(config.resume.enabled).toBe(true)
  })
})
