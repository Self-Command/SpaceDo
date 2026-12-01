import path from "node:path"
import { afterEach, describe, expect, it } from "vitest"

import { createMediaKey, resolveKeyPath } from "./storage"

const previousUploadsDir = process.env.UPLOADS_DIR

afterEach(() => {
  process.env.UPLOADS_DIR = previousUploadsDir
})

describe("media storage", () => {
  it("creates immutable-looking file names", () => {
    expect(createMediaKey("My Cover Image.PNG", "image/png")).toMatch(
      /^my-cover-image-[a-f0-9]{8}\.png$/
    )
  })

  it("rejects path traversal", () => {
    process.env.UPLOADS_DIR = "./uploads"
    expect(() => resolveKeyPath("../secret")).toThrow()
  })

  it("resolves allowed keys inside the uploads directory", () => {
    process.env.UPLOADS_DIR = "./uploads"
    expect(resolveKeyPath("avatar-a1b2c3.png")).toBe(
      path.resolve(process.cwd(), "uploads", "avatar-a1b2c3.png")
    )
  })
})
