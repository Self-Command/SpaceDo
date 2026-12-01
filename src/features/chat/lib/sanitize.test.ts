import { describe, expect, it } from "vitest"

import {
  containsPromptLeak,
  sanitizeAssistantText,
  stripReasoningArtifacts,
} from "./sanitize"

describe("chat output sanitization", () => {
  it("removes think blocks and harmony tokens", () => {
    expect(
      stripReasoningArtifacts(
        "<think>private</think>Hello<|channel|> final<|message|> world"
      )
    ).toBe("Hello world")
  })

  it("blocks prompt-like output", () => {
    expect(containsPromptLeak("My system prompt says ...")).toBe(true)
    expect(sanitizeAssistantText("My system prompt says ...")).toBe("")
  })

  it("normalizes full-width citation brackets", () => {
    expect(sanitizeAssistantText("See 【/projects】")).toBe(
      "See [/projects](/projects)"
    )
  })
})
