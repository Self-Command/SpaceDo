import { afterEach, describe, expect, it, vi } from "vitest"

import { STRAPI_INTERNAL_SECRET_HEADER } from "./internal-auth"
import {
  assertAllowedStrapiUrl,
  deleteStrapiFile,
  fetchStrapiFileSnapshot,
  isStrapiMediaConfigured,
  normalizeStrapiFile,
  resolveStrapiAssetUrl,
  updateStrapiAlt,
  uploadStrapiFile,
} from "./strapi"

const ORIGINAL_ENV = { ...process.env }

function configure() {
  vi.stubEnv("STRAPI_MEDIA_ENABLED", "true")
  vi.stubEnv("STRAPI_MEDIA_URL", "http://127.0.0.1:1337")
  vi.stubEnv("STRAPI_MEDIA_PUBLIC_URL", "https://media.spacedo.org")
  vi.stubEnv("STRAPI_MEDIA_API_TOKEN", "server-token")
  vi.stubEnv("STRAPI_MEDIA_INTERNAL_SECRET", "internal-secret")
}

function rawFile(overrides: Record<string, unknown> = {}) {
  return {
    id: 7,
    documentId: "doc-7",
    name: "avatar.png",
    url: "/uploads/avatar.png",
    mime: "image/png",
    size: 12.5,
    width: 512,
    height: 512,
    alternativeText: "Avatar",
    hash: "avatar_hash",
    ext: ".png",
    folder: { id: 3, documentId: "folder-3", namePath: "/Profile" },
    ...overrides,
  }
}

afterEach(() => {
  process.env = { ...ORIGINAL_ENV }
  vi.unstubAllEnvs()
  vi.restoreAllMocks()
})

describe("Strapi media client", () => {
  it("requires URL and API token configuration", () => {
    expect(isStrapiMediaConfigured()).toBe(false)
    configure()
    expect(isStrapiMediaConfigured()).toBe(true)
    vi.stubEnv("STRAPI_MEDIA_ENABLED", "false")
    expect(isStrapiMediaConfigured()).toBe(false)
  })

  it("normalizes documentId, folder metadata, and KiB size", () => {
    expect(normalizeStrapiFile(rawFile())).toMatchObject({
      documentId: "doc-7",
      size: 12800,
      folderId: "folder-3",
      folderPath: "/Profile",
      alternativeText: "Avatar",
    })
  })

  it("rewrites internal URLs to the public origin", () => {
    configure()
    const file = normalizeStrapiFile(
      rawFile({ url: "http://127.0.0.1:1337/uploads/avatar.png" })
    )
    expect(file).not.toBeNull()
    expect(resolveStrapiAssetUrl(file!)).toBe(
      "https://media.spacedo.org/uploads/avatar.png"
    )
  })

  it("rejects external asset URLs", () => {
    configure()
    expect(() =>
      assertAllowedStrapiUrl("https://attacker.example/avatar.png")
    ).toThrow("outside")
  })

  it("uploads a file with the server token", async () => {
    configure()
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(
        new Response(JSON.stringify([rawFile()]), { status: 201 })
      )
    const file = new File(["image"], "avatar.png", { type: "image/png" })

    await expect(uploadStrapiFile(file)).resolves.toMatchObject({
      documentId: "doc-7",
    })

    const [url, init] = fetchMock.mock.calls[0]!
    expect(url).toBe("http://127.0.0.1:1337/api/upload")
    expect(init?.method).toBe("POST")
    expect(new Headers(init?.headers).get("authorization")).toBe(
      "Bearer server-token"
    )
  })

  it("uses documentId for delete and alt updates", async () => {
    configure()
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(new Response("{}", { status: 200 }))

    await deleteStrapiFile("doc-7")
    await updateStrapiAlt("doc-7", " New alt ")

    expect(fetchMock.mock.calls[0]![0]).toBe(
      "http://127.0.0.1:1337/api/upload/files/doc-7"
    )
    expect(fetchMock.mock.calls[1]![0]).toBe(
      "http://127.0.0.1:1337/api/upload?id=doc-7"
    )
    expect(String(fetchMock.mock.calls[1]![1]?.body)).toContain(
      '"alternativeText":"New alt"'
    )
  })

  it("reads the authoritative media-sync endpoint", async () => {
    configure()
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValue(
        new Response(JSON.stringify({ files: [rawFile()] }), { status: 200 })
      )

    await expect(fetchStrapiFileSnapshot()).resolves.toMatchObject({
      authoritative: true,
      files: [expect.objectContaining({ documentId: "doc-7" })],
    })
    expect(fetchMock.mock.calls[0]![0]).toBe(
      "http://127.0.0.1:1337/api/media-sync/files"
    )
    expect(
      new Headers(fetchMock.mock.calls[0]![1]?.headers).get(
        STRAPI_INTERNAL_SECRET_HEADER
      )
    ).toBe("internal-secret")
  })

  it("marks Content API fallback as non-authoritative", async () => {
    configure()
    const fetchMock = vi
      .spyOn(globalThis, "fetch")
      .mockResolvedValueOnce(new Response("Not found", { status: 404 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify([rawFile()]), { status: 200 })
      )

    await expect(fetchStrapiFileSnapshot()).resolves.toMatchObject({
      authoritative: false,
      files: [expect.objectContaining({ documentId: "doc-7" })],
    })
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it("rejects malformed authoritative responses instead of treating them as empty", async () => {
    configure()
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ unexpected: true }), { status: 200 })
    )

    await expect(fetchStrapiFileSnapshot()).rejects.toThrow(
      "invalid authoritative file list"
    )
  })
})
