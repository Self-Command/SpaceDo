import { describe, expect, it } from "vitest"

import { pickBestModelMatch } from "./model-match"

const MODELS = [
  "deepseek/deepseek-v4.1-flash",
  "deepseek/deepseek-v4.1-flash-1017",
  "deepseek/deepseek-v4.1-flash:batch",
  "~deepseek/deepseek-flash-latest",
  "openai/gpt-4o-mini",
]

describe("pickBestModelMatch", () => {
  it("keeps an exact model", () => {
    expect(pickBestModelMatch("openai/gpt-4o-mini", MODELS)).toBe(
      "openai/gpt-4o-mini"
    )
  })

  it("resolves an incomplete legacy model id", () => {
    expect(pickBestModelMatch("deepseek-flash", MODELS)).toBe(
      "~deepseek/deepseek-flash-latest"
    )
  })

  it("does not choose batch models", () => {
    expect(pickBestModelMatch("deepseek-v4.1-flash-1017:batch", MODELS)).toBe(
      "deepseek/deepseek-v4.1-flash-1017"
    )
  })
})
