import { afterEach, describe, expect, it, vi } from "vitest"

import {
  STRAPI_INTERNAL_SECRET_HEADER,
  verifyStrapiInternalSecret,
} from "./internal-auth"

afterEach(() => {
  vi.unstubAllEnvs()
})

describe("verifyStrapiInternalSecret", () => {
  it("uses the shared Strapi bridge header", () => {
    expect(STRAPI_INTERNAL_SECRET_HEADER).toBe("x-spacedo-media-bridge")
  })

  it("accepts only the configured secret", () => {
    vi.stubEnv("STRAPI_MEDIA_INTERNAL_SECRET", "expected-secret")
    expect(verifyStrapiInternalSecret("expected-secret")).toBe(true)
    expect(verifyStrapiInternalSecret("wrong-secret")).toBe(false)
    expect(verifyStrapiInternalSecret("")).toBe(false)
  })

  it("rejects everything when the server secret is missing", () => {
    vi.stubEnv("STRAPI_MEDIA_INTERNAL_SECRET", "")
    expect(verifyStrapiInternalSecret("anything")).toBe(false)
  })
})
