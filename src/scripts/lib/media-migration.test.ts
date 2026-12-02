import { describe, expect, it, vi } from "vitest"

import type { StrapiFile } from "@/features/media/lib/strapi"
import type { MediaItem } from "@/features/media/types"

import {
  runMediaMigration,
  type LocalMediaMigrationRow,
  type MediaMigrationDependencies,
} from "./media-migration"

const row: LocalMediaMigrationRow = {
  id: "media-1",
  key: "cover-8f419a2f.png",
  fileName: "cover.png",
  mimeType: "image/png",
  alt: "Cover",
  provider: "local",
}

const uploaded: StrapiFile = {
  documentId: "doc-1",
  id: 1,
  ext: ".png",
  hash: "cover",
  name: "cover.png",
  mime: "image/png",
  size: 1024,
  width: 1200,
  height: 630,
  alternativeText: "",
  url: "/uploads/cover.png",
  folderId: null,
  folderPath: null,
  createdAt: null,
  updatedAt: null,
}

function dependencies(
  overrides: Partial<MediaMigrationDependencies> = {}
): MediaMigrationDependencies {
  return {
    readFile: vi.fn().mockResolvedValue(new Uint8Array([1, 2, 3])),
    upload: vi.fn().mockResolvedValue(uploaded),
    updateAlt: vi.fn().mockResolvedValue(undefined),
    upsert: vi.fn().mockResolvedValue({ id: row.id } as MediaItem),
    deleteStrapiFile: vi.fn().mockResolvedValue(undefined),
    ...overrides,
  }
}

describe("runMediaMigration", () => {
  it("does not upload in dry-run mode", async () => {
    const deps = dependencies()
    const report = await runMediaMigration({
      rows: [row],
      apply: false,
      dependencies: deps,
    })

    expect(report).toMatchObject({
      mode: "dry-run",
      total: 1,
      skipped: 1,
      migrated: 0,
    })
    expect(deps.upload).not.toHaveBeenCalled()
  })

  it("keeps the existing media id and key when applying", async () => {
    const deps = dependencies()
    const report = await runMediaMigration({
      rows: [row],
      apply: true,
      dependencies: deps,
    })

    expect(report.migrated).toBe(1)
    expect(deps.updateAlt).toHaveBeenCalledWith("doc-1", "Cover")
    expect(deps.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        documentId: "doc-1",
        alternativeText: "Cover",
      }),
      "media-1"
    )
  })

  it("removes the uploaded Strapi file when the mirror update fails", async () => {
    const deps = dependencies({
      upsert: vi.fn().mockRejectedValue(new Error("database unavailable")),
    })
    const report = await runMediaMigration({
      rows: [row],
      apply: true,
      dependencies: deps,
    })

    expect(report.failed).toHaveLength(1)
    expect(deps.deleteStrapiFile).toHaveBeenCalledWith("doc-1")
  })

  it("skips rows that were already migrated by an interrupted retry", async () => {
    const deps = dependencies()
    const report = await runMediaMigration({
      rows: [{ ...row, provider: "strapi" }],
      apply: true,
      dependencies: deps,
    })

    expect(report.alreadyMigrated).toBe(1)
    expect(deps.upload).not.toHaveBeenCalled()
  })
})
