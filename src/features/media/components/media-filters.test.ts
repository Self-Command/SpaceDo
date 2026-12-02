import { describe, expect, it } from "vitest"

import { ALL_MEDIA, UNFILED_MEDIA } from "../lib/view"
import type { MediaItem } from "../types"
import {
  filterMedia,
  filterMediaByFolder,
  filterMediaByTag,
} from "./media-browser"

function item(
  id: string,
  folderId: string | null,
  folderName: string | null,
  tags: MediaItem["tags"] = []
) {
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
    folderId,
    folderName,
    tags,
    createdAt: "2026-12-02T00:00:00.000Z",
    usageCount: 0,
  } satisfies MediaItem
}

describe("media filters", () => {
  const tagA = { id: "tag-a", name: "Cover", mediaCount: 1 }
  const tagB = { id: "tag-b", name: "Archive", mediaCount: 1 }
  const items = [
    item("root", null, null, [tagA]),
    item("article", "folder-blog", "Blog", [tagA, tagB]),
    item("child", "folder-child", "Blog / Child"),
    item("docs", "folder-docs", "Documents"),
  ]

  it("filters by exact folder, all files, and unfiled files", () => {
    expect(
      filterMediaByFolder(items, "folder-blog").map((entry) => entry.id)
    ).toEqual(["article"])
    expect(
      filterMediaByFolder(
        items,
        "folder-blog",
        new Set(["folder-blog", "folder-child"])
      ).map((entry) => entry.id)
    ).toEqual(["article", "child"])
    expect(filterMediaByFolder(items, ALL_MEDIA)).toHaveLength(4)
    expect(
      filterMediaByFolder(items, UNFILED_MEDIA).map((entry) => entry.id)
    ).toEqual(["root"])
  })

  it("filters by tag", () => {
    expect(filterMediaByTag(items, "tag-a").map((entry) => entry.id)).toEqual([
      "root",
      "article",
    ])
    expect(filterMediaByTag(items, null)).toHaveLength(4)
  })

  it("searches folder names and tags", () => {
    expect(filterMedia(items, "all", "blog").map((entry) => entry.id)).toEqual([
      "article",
      "child",
    ])
    expect(
      filterMedia(items, "all", "archive").map((entry) => entry.id)
    ).toEqual(["article"])
  })
})
