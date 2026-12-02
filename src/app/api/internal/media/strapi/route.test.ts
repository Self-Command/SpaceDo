import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"

import {
  deleteStrapiMirror,
  getStrapiMirrorUsage,
  upsertStrapiMedia,
} from "@/features/media/data/media"
import { STRAPI_INTERNAL_SECRET_HEADER } from "@/features/media/lib/internal-auth"

import { POST as guardDelete } from "./guard-delete/route"
import { POST as sync } from "./sync/route"

vi.mock("@/features/media/data/media", () => ({
  MediaError: class MediaError extends Error {},
  getStrapiMirrorUsage: vi.fn(),
  deleteStrapiMirror: vi.fn(),
  upsertStrapiMedia: vi.fn(),
}))

const rawFile = {
  id: 7,
  documentId: "doc-7",
  name: "avatar.png",
  url: "/uploads/avatar.png",
  mime: "image/png",
  size: 12,
  alternativeText: "Avatar",
}

function request(path: string, body: unknown, secret = "internal-secret") {
  return new Request(`http://localhost${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      [STRAPI_INTERNAL_SECRET_HEADER]: secret,
    },
    body: JSON.stringify(body),
  })
}

beforeEach(() => {
  vi.stubEnv("STRAPI_MEDIA_INTERNAL_SECRET", "internal-secret")
  vi.mocked(getStrapiMirrorUsage).mockResolvedValue({
    exists: true,
    usageCount: 0,
  })
  vi.mocked(upsertStrapiMedia).mockResolvedValue({
    id: "media-1",
  } as never)
})

afterEach(() => {
  vi.clearAllMocks()
  vi.unstubAllEnvs()
})

describe("internal Strapi media routes", () => {
  it("rejects requests without the bridge secret", async () => {
    const response = await guardDelete(
      request("/guard", { documentId: "doc-7" }, "wrong")
    )
    expect(response.status).toBe(401)
  })

  it("blocks deletion when the mirror has usage", async () => {
    vi.mocked(getStrapiMirrorUsage).mockResolvedValue({
      exists: true,
      usageCount: 2,
    })
    const response = await guardDelete(
      request("/guard", { documentId: "doc-7" })
    )
    expect(response.status).toBe(409)
  })

  it("allows deletion for an unused mirror", async () => {
    const response = await guardDelete(
      request("/guard", { documentId: "doc-7" })
    )
    expect(response.status).toBe(204)
  })

  it("upserts Strapi files through the sync route", async () => {
    const response = await sync(
      request("/sync", { action: "upsert", file: rawFile })
    )
    expect(response.status).toBe(200)
    expect(upsertStrapiMedia).toHaveBeenCalledWith(
      expect.objectContaining({
        documentId: "doc-7",
        alternativeText: "Avatar",
      })
    )
  })

  it("removes a mirror after Strapi deletes the file", async () => {
    const response = await sync(
      request("/sync", {
        action: "delete",
        file: { documentId: "doc-7" },
      })
    )
    expect(response.status).toBe(204)
    expect(deleteStrapiMirror).toHaveBeenCalledWith("doc-7")
  })
})
