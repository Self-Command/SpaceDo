import "server-only"

import { STRAPI_INTERNAL_SECRET_HEADER } from "./internal-auth"

type StrapiFolder = {
  documentId?: string | null
  id?: number | string | null
  name?: string | null
  path?: string | null
  namePath?: string | null
}

export type StrapiFile = {
  documentId: string
  id: number | string | null
  ext: string | null
  hash: string | null
  name: string
  mime: string
  size: number
  width: number | null
  height: number | null
  alternativeText: string
  url: string
  folderId: string | null
  folderPath: string | null
  createdAt: string | null
  updatedAt: string | null
}

export type StrapiFileSnapshot = {
  files: StrapiFile[]
  /** True only when the internal media-sync endpoint returned the full list. */
  authoritative: boolean
}

type StrapiConfig = {
  apiUrl: string
  publicUrl: string
  apiToken: string
  internalSecret: string
}

function getStrapiConfig(): StrapiConfig | null {
  if (process.env.STRAPI_MEDIA_ENABLED === "false") return null

  const apiUrl = process.env.STRAPI_MEDIA_URL?.trim().replace(/\/+$/, "")
  const publicUrl = (
    process.env.STRAPI_MEDIA_PUBLIC_URL?.trim() || apiUrl
  )?.replace(/\/+$/, "")
  const apiToken = process.env.STRAPI_MEDIA_API_TOKEN?.trim()
  const internalSecret = process.env.STRAPI_MEDIA_INTERNAL_SECRET?.trim() || ""

  if (!apiUrl || !publicUrl || !apiToken) return null

  return { apiUrl, publicUrl, apiToken, internalSecret }
}

export function isStrapiMediaConfigured() {
  return getStrapiConfig() !== null
}

export function getStrapiMediaAdminUrl() {
  return getStrapiConfig() ? `${getStrapiConfig()!.publicUrl}/admin` : null
}

function requireStrapiConfig() {
  const config = getStrapiConfig()
  if (!config) {
    throw new Error("Strapi media is not configured")
  }
  return config
}

function stringValue(value: unknown) {
  return typeof value === "string" ? value : null
}

function numberValue(value: unknown) {
  return typeof value === "number" && Number.isFinite(value) ? value : null
}

function idValue(value: unknown) {
  return typeof value === "string" || typeof value === "number" ? value : null
}

function resolveFolder(file: Record<string, unknown>): StrapiFolder | null {
  const folder = file.folder
  if (!folder || typeof folder !== "object" || Array.isArray(folder)) {
    return null
  }
  return folder as StrapiFolder
}

export function normalizeStrapiFile(value: unknown): StrapiFile | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null
  const file = value as Record<string, unknown>
  const documentId = stringValue(file.documentId)
  const url = stringValue(file.url)
  const mime = stringValue(file.mime)
  if (!documentId || !url || !mime) return null

  const folder = resolveFolder(file)
  const folderId =
    stringValue(file.folderId) ??
    stringValue(folder?.documentId) ??
    (folder?.id == null ? null : String(folder.id))
  const folderPath =
    stringValue(file.folderPath) ??
    stringValue(folder?.namePath) ??
    stringValue(folder?.path)
  const rawSize = numberValue(file.size)
  const ext = stringValue(file.ext)
  const baseName =
    stringValue(file.name) ?? stringValue(file.hash) ?? `strapi-${documentId}`
  const name =
    ext && !baseName.toLowerCase().endsWith(ext.toLowerCase())
      ? `${baseName}${ext}`
      : baseName

  return {
    documentId,
    id: idValue(file.id),
    ext,
    hash: stringValue(file.hash),
    name,
    mime,
    size: rawSize === null ? 0 : Math.max(0, Math.round(rawSize * 1024)),
    width: numberValue(file.width),
    height: numberValue(file.height),
    alternativeText: stringValue(file.alternativeText) ?? "",
    url,
    folderId,
    folderPath,
    createdAt: stringValue(file.createdAt),
    updatedAt: stringValue(file.updatedAt),
  }
}

function strapiHeaders(extra?: HeadersInit) {
  const { apiToken } = requireStrapiConfig()
  return {
    Authorization: `Bearer ${apiToken}`,
    ...extra,
  }
}

async function strapiRequest(
  path: string,
  init: RequestInit = {},
  timeoutMs = 15_000
) {
  const { apiUrl } = requireStrapiConfig()
  const response = await fetch(`${apiUrl}${path}`, {
    ...init,
    headers: strapiHeaders(init.headers),
    signal: AbortSignal.timeout(timeoutMs),
  })
  return response
}

export async function uploadStrapiFile(
  file: File,
  folderNumericId?: string | number | null
) {
  const body = new FormData()
  body.append("files", file)
  if (folderNumericId !== undefined && folderNumericId !== null) {
    body.append("folder", String(folderNumericId))
  }

  const response = await strapiRequest(
    "/api/upload",
    {
      method: "POST",
      body,
    },
    60_000
  )

  if (!response.ok) {
    throw new Error(`Strapi upload failed (${response.status})`)
  }

  const payload = (await response.json()) as unknown
  const raw = Array.isArray(payload) ? payload[0] : payload
  const normalized = normalizeStrapiFile(raw)
  if (!normalized) {
    throw new Error("Strapi returned an invalid upload response")
  }
  return normalized
}

export async function deleteStrapiFile(documentId: string) {
  // Strapi 5 content routes resolve both numeric ids and documentIds here.
  const response = await strapiRequest(
    `/api/upload/files/${encodeURIComponent(documentId)}`,
    { method: "DELETE" }
  )
  if (!response.ok) {
    throw new Error(`Strapi delete failed (${response.status})`)
  }
}

export async function updateStrapiAlt(documentId: string, alt: string) {
  // The upload multiplexer delegates `?id=` without files to updateFileInfo.
  const response = await strapiRequest(
    `/api/upload?id=${encodeURIComponent(documentId)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fileInfo: { alternativeText: alt.trim() } }),
    }
  )
  if (!response.ok) {
    throw new Error(`Strapi alt update failed (${response.status})`)
  }
}

export async function fetchStrapiFileSnapshot(): Promise<StrapiFileSnapshot> {
  const config = requireStrapiConfig()
  let response: Response
  let authoritative = false

  if (config.internalSecret) {
    response = await fetch(`${config.apiUrl}/api/media-sync/files`, {
      headers: { [STRAPI_INTERNAL_SECRET_HEADER]: config.internalSecret },
      signal: AbortSignal.timeout(5_000),
      cache: "no-store",
    })
    authoritative = response.ok
  } else {
    response = await strapiRequest("/api/upload/files?populate[folder]=true", {
      cache: "no-store",
    })
  }

  if (response.status === 404 && config.internalSecret) {
    response = await strapiRequest("/api/upload/files?populate[folder]=true", {
      cache: "no-store",
    })
    authoritative = false
  }

  if (!response.ok) {
    throw new Error(`Strapi file list failed (${response.status})`)
  }

  const payload = (await response.json()) as unknown
  const parsedFiles = Array.isArray(payload)
    ? payload
    : payload &&
        typeof payload === "object" &&
        Array.isArray((payload as { files?: unknown }).files)
      ? (payload as { files: unknown[] }).files
      : payload &&
          typeof payload === "object" &&
          Array.isArray((payload as { data?: unknown }).data)
        ? (payload as { data: unknown[] }).data
        : null

  if (authoritative && parsedFiles === null) {
    throw new Error("Strapi returned an invalid authoritative file list")
  }

  const files = (parsedFiles ?? [])
    .map(normalizeStrapiFile)
    .filter((file): file is StrapiFile => file !== null)

  return { files, authoritative }
}

export async function fetchStrapiFiles(): Promise<StrapiFile[]> {
  return (await fetchStrapiFileSnapshot()).files
}

function getPublicOrigin() {
  return new URL(requireStrapiConfig().publicUrl).origin
}

export function resolveStrapiAssetUrl(file: StrapiFile) {
  const publicUrl = requireStrapiConfig().publicUrl
  const publicOrigin = getPublicOrigin()
  const raw = new URL(file.url, publicUrl)

  if (raw.origin === publicOrigin) return raw.toString()

  const internalOrigin = new URL(requireStrapiConfig().apiUrl).origin
  if (raw.origin === internalOrigin) {
    return new URL(`${raw.pathname}${raw.search}`, publicUrl).toString()
  }

  throw new Error("Strapi asset URL points outside the configured origin")
}

export function assertAllowedStrapiUrl(value: string) {
  const url = new URL(value)
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("Unsupported Strapi asset URL protocol")
  }
  if (url.origin !== getPublicOrigin()) {
    throw new Error("Strapi asset URL points outside the configured origin")
  }
  return url.toString()
}
