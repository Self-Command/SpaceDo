import { beforeEach, describe, expect, it, vi } from "vitest"

import { POST } from "./route"

const FOLDER_ID = "11111111-1111-4111-8111-111111111111"

const mocks = vi.hoisted(() => ({
  createMedia: vi.fn(),
  getAdminSession: vi.fn(),
}))

vi.mock("@/features/admin/lib/session", () => ({
  getAdminSession: mocks.getAdminSession,
}))

vi.mock("@/features/media/data/media", () => ({
  MediaError: class MediaError extends Error {},
  createMedia: mocks.createMedia,
}))

function uploadRequest(folderId?: string) {
  const body = new FormData()
  body.append("files", new File(["image"], "cover.png", { type: "image/png" }))
  if (folderId) body.append("folderId", folderId)

  return new Request("http://localhost/api/console/media", {
    method: "POST",
    body,
  })
}

beforeEach(() => {
  vi.clearAllMocks()
  mocks.getAdminSession.mockResolvedValue({ user: { id: "admin" } })
  mocks.createMedia.mockResolvedValue({
    id: "media-1",
    key: "cover.png",
    fileName: "cover.png",
    mimeType: "image/png",
    kind: "image",
    size: 5,
    width: 1,
    height: 1,
    alt: "",
    folderId: FOLDER_ID,
    folderName: "Covers",
    tags: [],
    createdAt: "2026-12-02T00:00:00.000Z",
    usageCount: 0,
  })
})

describe("console media upload route", () => {
  it("passes the selected folder to createMedia", async () => {
    const response = await POST(uploadRequest(FOLDER_ID))

    expect(response.status).toBe(201)
    expect(mocks.createMedia).toHaveBeenCalledWith(expect.any(File), FOLDER_ID)
  })

  it("keeps root uploads when no folder is selected", async () => {
    await POST(uploadRequest())
    expect(mocks.createMedia).toHaveBeenCalledWith(expect.any(File), null)
  })

  it("rejects malformed folder ids", async () => {
    const response = await POST(uploadRequest("not-a-uuid"))

    expect(response.status).toBe(400)
    expect(mocks.createMedia).not.toHaveBeenCalled()
  })
})
