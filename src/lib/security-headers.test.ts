import { describe, expect, it } from "vitest"

import {
  buildContentSecurityPolicy,
  getSecurityHeaders,
  PUBLIC_ASSET_CACHE_CONTROL,
} from "./security-headers"

describe("security headers", () => {
  it("keeps development allowances out of production", () => {
    const development = buildContentSecurityPolicy({ isDevelopment: true })
    const production = buildContentSecurityPolicy({ isDevelopment: false })

    expect(development).toContain("'unsafe-eval'")
    expect(development).toContain("ws:")
    expect(production).not.toContain("'unsafe-eval'")
    expect(production).not.toContain("ws:")
    expect(production).toContain("upgrade-insecure-requests")
  })

  it("allows the integrations SpaceDo actually ships", () => {
    const policy = buildContentSecurityPolicy({ isDevelopment: false })

    expect(policy).toContain("https://api.openpanel.dev")
    expect(policy).toContain("https://cdn.carbonads.com")
    expect(policy).toContain("https://v1.hitokoto.cn")
    expect(policy).toContain("https://www.youtube.com")
    expect(policy).toContain("frame-ancestors 'self'")
    expect(policy).toContain("object-src 'none'")
  })

  it("adds the browser hardening headers and caches public assets", () => {
    const headers = getSecurityHeaders({ isDevelopment: false })
    const keys = headers.map((header) => header.key)

    expect(keys).toContain("Content-Security-Policy")
    expect(keys).toContain("Strict-Transport-Security")
    expect(keys).toContain("X-Content-Type-Options")
    expect(keys).toContain("X-Frame-Options")
    expect(keys).toContain("Referrer-Policy")
    expect(PUBLIC_ASSET_CACHE_CONTROL).toBe(
      "public, max-age=3600, s-maxage=31536000"
    )
  })
})
