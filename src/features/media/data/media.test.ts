import { describe, expect, it } from "vitest"

import type { StrapiFile } from "../lib/strapi"
import { resolveStrapiMirrorKey } from "./media"

const file: StrapiFile = {
  documentId: "doc-1",
  id: 1,
  ext: ".png",
  hash: "cover",
  name: "cover.png",
  mime: "image/png",
  size: 1024,
  width: 1200,
  height: 630,
  alternativeText: "Cover",
  url: "/uploads/cover.png",
  folderId: null,
  folderPath: null,
  createdAt: null,
  updatedAt: null,
}

describe("resolveStrapiMirrorKey", () => {
  it("preserves the stable site key when migrating an existing row", () => {
    expect(resolveStrapiMirrorKey(file, "cover-8f419a2f.png")).toBe(
      "cover-8f419a2f.png"
    )
  })

  it("generates a deterministic key for a new Strapi-only asset", () => {
    expect(resolveStrapiMirrorKey(file)).toBe("strapi-doc-1.png")
  })
})
