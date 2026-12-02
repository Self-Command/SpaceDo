import { beforeEach, describe, expect, it, vi } from "vitest"

import { GET } from "./route"

const mocks = vi.hoisted(() => {
  const chain = {
    select: vi.fn(),
    from: vi.fn(),
    where: vi.fn(),
    limit: vi.fn(),
  }
  chain.select.mockReturnValue(chain)
  chain.from.mockReturnValue(chain)
  chain.where.mockReturnValue(chain)

  return {
    chain,
    getDb: vi.fn(() => chain),
    readMediaFile: vi.fn(),
    assertAllowedStrapiUrl: vi.fn(),
  }
})

vi.mock("@/db", () => ({
  getDb: mocks.getDb,
  schema: {
    media: {
      key: "key",
      mimeType: "mime_type",
      fileName: "file_name",
      provider: "provider",
      externalUrl: "external_url",
    },
  },
}))

vi.mock("drizzle-orm", () => ({
  eq: vi.fn(() => ({})),
}))

vi.mock("@/features/media/lib/storage", () => ({
  readMediaFile: mocks.readMediaFile,
}))

vi.mock("@/features/media/lib/strapi", () => ({
  assertAllowedStrapiUrl: mocks.assertAllowedStrapiUrl,
}))

function row(overrides: Record<string, unknown> = {}) {
  return {
    mimeType: "image/jpeg",
    fileName: "cover.jpg",
    provider: "local",
    externalUrl: null,
    ...overrides,
  }
}

function request() {
  return GET(new Request("http://localhost/media/cover.jpg"), {
    params: Promise.resolve({ key: "cover.jpg" }),
  })
}

beforeEach(() => {
  vi.clearAllMocks()
  mocks.chain.limit.mockResolvedValue([row()])
  mocks.readMediaFile.mockResolvedValue(Buffer.from("image"))
})

describe("media route", () => {
  it("redirects Strapi-backed media to the validated public URL", async () => {
    mocks.chain.limit.mockResolvedValue([
      row({
        provider: "strapi",
        externalUrl: "https://media.spacedo.org/uploads/cover.jpg",
      }),
    ])
    mocks.assertAllowedStrapiUrl.mockReturnValue(
      "https://media.spacedo.org/uploads/cover.jpg"
    )

    const response = await request()

    expect(response.status).toBe(302)
    expect(response.headers.get("location")).toBe(
      "https://media.spacedo.org/uploads/cover.jpg"
    )
  })

  it("falls back to the retained local file when Strapi is unavailable", async () => {
    mocks.chain.limit.mockResolvedValue([
      row({
        provider: "strapi",
        externalUrl: "https://media.spacedo.org/uploads/cover.jpg",
      }),
    ])
    mocks.assertAllowedStrapiUrl.mockImplementation(() => {
      throw new Error("Strapi disabled")
    })

    const response = await request()

    expect(response.status).toBe(200)
    expect(await response.text()).toBe("image")
    expect(response.headers.get("content-type")).toBe("image/jpeg")
  })

  it("returns 404 when neither Strapi nor a local fallback is available", async () => {
    mocks.chain.limit.mockResolvedValue([
      row({
        provider: "strapi",
        externalUrl: "https://media.spacedo.org/uploads/missing.jpg",
      }),
    ])
    mocks.assertAllowedStrapiUrl.mockImplementation(() => {
      throw new Error("Strapi disabled")
    })
    mocks.readMediaFile.mockRejectedValue(new Error("ENOENT"))

    const response = await request()

    expect(response.status).toBe(404)
  })
})
