import { beforeEach, describe, expect, it, vi } from "vitest"

import { bulkDeleteMedia } from "./media"

const mocks = vi.hoisted(() => ({
  deleteMediaFile: vi.fn(),
  getDb: vi.fn(),
}))

vi.mock("@/db", async (importOriginal) => {
  const actual = await importOriginal()
  return { ...(actual as Record<string, unknown>), getDb: mocks.getDb }
})

vi.mock("../lib/storage", () => ({
  createMediaKey: vi.fn(),
  deleteMediaFile: mocks.deleteMediaFile,
  readMediaFile: vi.fn(),
  writeMediaFile: vi.fn(),
}))

function row(id: string, fileName: string, key: string, usageCount: number) {
  return {
    media: { id, fileName, key },
    usageCount,
  }
}

function fakeDb(rows: ReturnType<typeof row>[], removedKeys: string[]) {
  const returning = vi
    .fn()
    .mockImplementation(async () => [{ key: removedKeys.shift() }])
  const deleteQuery = {
    where: vi.fn(() => ({ returning })),
  }

  return {
    select: vi.fn(() => ({
      from() {
        return this
      },
      leftJoin() {
        return this
      },
      where() {
        return this
      },
      groupBy: vi.fn().mockResolvedValue(rows),
    })),
    delete: vi.fn(() => deleteQuery),
  }
}

beforeEach(() => {
  vi.clearAllMocks()
  mocks.deleteMediaFile.mockResolvedValue(undefined)
})

describe("bulkDeleteMedia", () => {
  it("deletes unused files and reports referenced blockers", async () => {
    const rows = [
      row("used", "used.jpg", "used.jpg", 2),
      row("free-a", "free-a.jpg", "free-a.jpg", 0),
      row("free-b", "free-b.jpg", "free-b.jpg", 0),
    ]
    mocks.getDb.mockReturnValue(fakeDb(rows, ["free-a.jpg", "free-b.jpg"]))

    await expect(
      bulkDeleteMedia(rows.map((entry) => entry.media.id))
    ).resolves.toEqual({
      ok: true,
      deleted: 2,
      blocked: [{ id: "used", fileName: "used.jpg", usageCount: 2 }],
    })

    expect(mocks.deleteMediaFile).toHaveBeenCalledTimes(2)
    expect(mocks.deleteMediaFile).toHaveBeenNthCalledWith(1, "free-a.jpg")
    expect(mocks.deleteMediaFile).toHaveBeenNthCalledWith(2, "free-b.jpg")
  })

  it("returns an empty success for no ids", async () => {
    await expect(bulkDeleteMedia([])).resolves.toEqual({
      ok: true,
      deleted: 0,
      blocked: [],
    })
    expect(mocks.getDb).not.toHaveBeenCalled()
  })
})
