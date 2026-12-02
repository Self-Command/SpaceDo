import { describe, expect, it } from "vitest"

import { getMediaFolderPath, wouldCreateFolderCycle } from "./folders"

const folders = [
  { id: "root", name: "Blog", parentId: null },
  { id: "covers", name: "Covers", parentId: "root" },
  { id: "social", name: "Social", parentId: "covers" },
  { id: "media", name: "Media", parentId: null },
]

describe("media folders", () => {
  it("detects self and descendant cycles", () => {
    expect(wouldCreateFolderCycle(folders, "root", "root")).toBe(true)
    expect(wouldCreateFolderCycle(folders, "root", "social")).toBe(true)
    expect(wouldCreateFolderCycle(folders, "social", "media")).toBe(false)
    expect(wouldCreateFolderCycle(folders, "root", null)).toBe(false)
  })

  it("builds stable folder paths", () => {
    expect(getMediaFolderPath(folders, "social")).toBe("Blog / Covers / Social")
    expect(getMediaFolderPath(folders, "missing")).toBe("")
  })
})
