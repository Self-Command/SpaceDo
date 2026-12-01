import { describe, expect, it } from "vitest"

import { createRateLimiter } from "./rate-limit"

describe("chat rate limit", () => {
  it("allows the configured number of requests in a window", () => {
    let now = 0
    const limiter = createRateLimiter({
      requests: 2,
      windowMs: 1_000,
      now: () => now,
    })

    expect(limiter.check("1.1.1.1").allowed).toBe(true)
    expect(limiter.check("1.1.1.1").allowed).toBe(true)
    expect(limiter.check("1.1.1.1")).toEqual({
      allowed: false,
      retryAfter: 1,
    })

    now = 1_001
    expect(limiter.check("1.1.1.1").allowed).toBe(true)
  })

  it("keeps separate buckets per IP", () => {
    const limiter = createRateLimiter({
      requests: 1,
      windowMs: 1_000,
      now: () => 0,
    })

    expect(limiter.check("1.1.1.1").allowed).toBe(true)
    expect(limiter.check("2.2.2.2").allowed).toBe(true)
  })
})
