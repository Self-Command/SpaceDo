import { beforeEach, describe, expect, it, vi } from "vitest"

import { createMedia, reconcileStrapiMedia } from "./media"

const mocks = vi.hoisted(() => {
  const returning = vi.fn()
  const values = vi.fn(() => ({ returning }))
  const insert = vi.fn(() => ({ values }))

  return {
    insert,
    returning,
    getDb: vi.fn(() => ({ insert })),
    writeMediaFile: vi.fn(),
    deleteMediaFile: vi.fn(),
    uploadStrapiFile: vi.fn(),
    deleteStrapiFile: vi.fn(),
    fetchStrapiFileSnapshot: vi.fn(),
  }
})

vi.mock("@/db", () => ({
  getDb: mocks.getDb,
  schema: {
    media: {},
    mediaUsage: {},
  },
}))

vi.mock("../lib/storage", () => ({
  createMediaKey: () => "fallback.pdf",
  writeMediaFile: mocks.writeMediaFile,
  deleteMediaFile: mocks.deleteMediaFile,
  readMediaFile: vi.fn(),
}))

vi.mock("../lib/strapi", () => ({
  isStrapiMediaConfigured: () => true,
  uploadStrapiFile: mocks.uploadStrapiFile,
  deleteStrapiFile: mocks.deleteStrapiFile,
  fetchStrapiFileSnapshot: mocks.fetchStrapiFileSnapshot,
  resolveStrapiAssetUrl: vi.fn(),
  updateStrapiAlt: vi.fn(),
}))

const createdAt = new Date("2026-12-02T00:00:00.000Z")

function mediaRow() {
  return {
    id: "media-1",
    key: "fallback.pdf",
    fileName: "fallback.pdf",
    mimeType: "application/pdf",
    size: 3,
    width: null,
    height: null,
    alt: "",
    provider: "local",
    externalId: null,
    externalUrl: null,
    folderId: null,
    folderPath: null,
    createdAt,
    updatedAt: createdAt,
  }
}

beforeEach(() => {
  vi.clearAllMocks()
  mocks.returning.mockResolvedValue([mediaRow()])
  mocks.uploadStrapiFile.mockRejectedValue(new Error("Strapi offline"))
  mocks.deleteStrapiFile.mockResolvedValue(undefined)
})

describe("createMedia fallback", () => {
  it("keeps uploads working through local storage when Strapi is unavailable", async () => {
    const file = new File(["pdf"], "fallback.pdf", {
      type: "application/pdf",
    })

    const result = await createMedia(file)

    expect(result.provider).toBe("local")
    expect(result.key).toBe("fallback.pdf")
    expect(mocks.uploadStrapiFile).toHaveBeenCalledWith(file)
    expect(mocks.writeMediaFile).toHaveBeenCalledWith(
      "fallback.pdf",
      expect.any(Buffer)
    )
    expect(mocks.insert).toHaveBeenCalled()
  })

  it("does not prune mirrors when only a non-authoritative list is available", async () => {
    mocks.fetchStrapiFileSnapshot.mockResolvedValue({
      files: [],
      authoritative: false,
    })

    await reconcileStrapiMedia(true)

    expect(mocks.getDb).not.toHaveBeenCalled()
  })
})
