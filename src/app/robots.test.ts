import { afterEach, describe, expect, it, vi } from "vitest"

import robots from "./robots"

describe("robots", () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  it("disallows every crawler when SITE_NOINDEX is true", () => {
    vi.stubEnv("SITE_NOINDEX", "true")

    expect(robots()).toMatchObject({
      rules: [{ userAgent: "*", disallow: "/" }],
    })
  })

  it("publishes the sitemap in production mode", () => {
    vi.stubEnv("SITE_NOINDEX", "false")

    const result = robots()
    expect(result).toMatchObject({
      sitemap: expect.stringContaining("/sitemap.xml"),
    })
    expect(result.rules).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          disallow: expect.arrayContaining([
            "/console",
            "/zh/console",
            "/en/console",
            "/api",
          ]),
        }),
      ])
    )
  })
})
