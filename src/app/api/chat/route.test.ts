import { afterEach, describe, expect, it, vi } from "vitest"

vi.mock("server-only", () => ({}))

const { POST } = await import("./route")

describe("chat API fallback", () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it("returns a stable unavailable code without an API key", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "")
    const response = await POST(
      new Request("http://localhost/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          messages: [{ role: "user", parts: [{ type: "text", text: "hi" }] }],
        }),
      })
    )

    expect(response.status).toBe(503)
    await expect(response.json()).resolves.toEqual({ error: "unavailable" })
  })

  it("rejects malformed requests before calling a provider", async () => {
    vi.stubEnv("OPENROUTER_API_KEY", "test-key")
    const response = await POST(
      new Request("http://localhost/api/chat", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ messages: [] }),
      })
    )

    expect(response.status).toBe(400)
    await expect(response.json()).resolves.toEqual({ error: "error" })
  })
})
