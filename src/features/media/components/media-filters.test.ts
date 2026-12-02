import { describe, expect, it } from "vitest"

import type { MediaItem } from "../types"
import { filterMediaByFolder, getMediaFolders } from "./media-browser"

function item(id: string, folderId: string | null, folderPath: string | null) {
  return {
    id,
    key: `${id}.png`,
    fileName: `${id}.png`,
    mimeType: "image/png",
    kind: "image",
    size: 100,
    width: 100,
    height: 100,
    alt: "",
    provider: "strapi",
    externalId: id,
    externalUrl: `https://media.spacedo.org/uploads/${id}.png`,
    folderId,
    folderPath,
    createdAt: "2026-12-02T00:00:00.000Z",
    usageCount: 0,
  } satisfies MediaItem
}

describe("media folder filters", () => {
  const items = [
    item("root", null, null),
    item("article", "folder-a", "/Blog/Article"),
    item("cover", "folder-b", "/Blog/Cover"),
  ]

  it("lists unique folders in label order", () => {
    expect(getMediaFolders(items)).toEqual([
      { id: "folder-a", label: "/Blog/Article" },
      { id: "folder-b", label: "/Blog/Cover" },
    ])
  })

  it("filters by exact folder id and keeps all files when cleared", () => {
    expect(
      filterMediaByFolder(items, "folder-a").map((entry) => entry.id)
    ).toEqual(["article"])
    expect(filterMediaByFolder(items, null)).toHaveLength(3)
  })
})
