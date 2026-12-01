import { describe, expect, it } from "vitest"

import {
  CONSOLE_BASE_PATH,
  CONSOLE_LOGIN_PATH,
  consolePath,
  consolePathname,
} from "./paths"

describe("admin paths", () => {
  it("keeps Chinese admin routes unprefixed", () => {
    expect(CONSOLE_BASE_PATH).toBe("/console")
    expect(CONSOLE_LOGIN_PATH).toBe("/console/login")
    expect(consolePath("zh")).toBe("/console")
    expect(consolePath("zh", "/blog/new")).toBe("/console/blog/new")
  })

  it("prefixes English admin routes", () => {
    expect(consolePath("en", CONSOLE_BASE_PATH)).toBe("/en/console")
    expect(consolePath("en", "/media")).toBe("/en/console/media")
  })

  it("normalizes locale-prefixed pathnames for nav matching", () => {
    expect(consolePathname("/en/console/blog/123")).toBe("/console/blog/123")
    expect(consolePathname("/console/profile")).toBe("/console/profile")
  })
})
