import { generateText } from "ai"
import { MockLanguageModelV4 } from "ai/test"
import { describe, expect, it } from "vitest"

describe("AI SDK installation", () => {
  it("runs a deterministic mock provider", async () => {
    const result = await generateText({
      model: new MockLanguageModelV4({
        doGenerate: async () => ({
          content: [{ type: "text", text: "SpaceDo is grounded." }],
          finishReason: { unified: "stop", raw: undefined },
          usage: {
            inputTokens: {
              total: 10,
              noCache: 10,
              cacheRead: undefined,
              cacheWrite: undefined,
            },
            outputTokens: {
              total: 20,
              text: 20,
              reasoning: undefined,
            },
          },
          warnings: [],
        }),
      }),
      prompt: "Say hello",
    })

    expect(result.text).toBe("SpaceDo is grounded.")
  })
})
