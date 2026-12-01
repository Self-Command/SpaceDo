import { afterEach, describe, expect, it, vi } from "vitest"

import { isAdminConfigured, isAdminDevLoginEnabled } from "./env"

function setAdminEnv(secret: string) {
  vi.stubEnv("DATABASE_URL", "postgres://localhost/site")
  vi.stubEnv("BETTER_AUTH_SECRET", secret)
  vi.stubEnv("BETTER_AUTH_URL", "http://localhost:3000")
  vi.stubEnv("GITHUB_CLIENT_ID", "client-id")
  vi.stubEnv("GITHUB_CLIENT_SECRET", "client-secret")
  vi.stubEnv("ADMIN_GITHUB_USERNAME", "Self-Command")
}

afterEach(() => {
  vi.unstubAllEnvs()
})

describe("admin environment readiness", () => {
  it("rejects a short Better Auth secret", () => {
    setAdminEnv("too-short")
    expect(isAdminConfigured()).toBe(false)
  })

  it("accepts a complete environment with a 32-character secret", () => {
    setAdminEnv("x".repeat(32))
    expect(isAdminConfigured()).toBe(true)
  })

  it("allows a development-only local admin session without GitHub OAuth", () => {
    setAdminEnv("x".repeat(32))
    vi.stubEnv("NODE_ENV", "development")
    vi.stubEnv("GITHUB_CLIENT_ID", "")
    vi.stubEnv("GITHUB_CLIENT_SECRET", "")
    vi.stubEnv("ADMIN_DEV_LOGIN", "true")

    expect(isAdminDevLoginEnabled()).toBe(true)
    expect(isAdminConfigured()).toBe(true)
  })

  it("never enables the local admin session in production", () => {
    setAdminEnv("x".repeat(32))
    vi.stubEnv("NODE_ENV", "production")
    vi.stubEnv("GITHUB_CLIENT_ID", "")
    vi.stubEnv("GITHUB_CLIENT_SECRET", "")
    vi.stubEnv("ADMIN_DEV_LOGIN", "true")

    expect(isAdminDevLoginEnabled()).toBe(false)
    expect(isAdminConfigured()).toBe(false)
  })
})
