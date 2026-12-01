import { describe, expect, it } from "vitest"

import {
  isAdminGithubUsernameAllowed,
  parseAdminGithubUsernames,
} from "./admin-access"

describe("admin GitHub allowlist", () => {
  it("normalizes comma-separated usernames", () => {
    expect(parseAdminGithubUsernames(" Self-Command, BY9700 ")).toEqual([
      "self-command",
      "by9700",
    ])
  })

  it("accepts only configured accounts", () => {
    expect(
      isAdminGithubUsernameAllowed("Self-Command", "Self-Command,BY9700")
    ).toBe(true)
    expect(isAdminGithubUsernameAllowed("other", "Self-Command,BY9700")).toBe(
      false
    )
    expect(isAdminGithubUsernameAllowed(undefined, "Self-Command")).toBe(false)
  })
})
