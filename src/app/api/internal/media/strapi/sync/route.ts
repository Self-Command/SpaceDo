import { NextResponse } from "next/server"
import { z } from "zod"

import {
  deleteStrapiMirror,
  MediaError,
  upsertStrapiMedia,
} from "@/features/media/data/media"
import {
  STRAPI_INTERNAL_SECRET_HEADER,
  verifyStrapiInternalSecret,
} from "@/features/media/lib/internal-auth"
import { normalizeStrapiFile } from "@/features/media/lib/strapi"

const bodySchema = z.object({
  action: z.enum(["upsert", "delete"]),
  file: z.unknown(),
})

function getDocumentId(value: unknown) {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null
  const documentId = (value as { documentId?: unknown }).documentId
  return typeof documentId === "string" && documentId.trim()
    ? documentId.trim()
    : null
}

export async function POST(request: Request) {
  if (
    !verifyStrapiInternalSecret(
      request.headers.get(STRAPI_INTERNAL_SECRET_HEADER)
    )
  ) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
  }

  const parsed = bodySchema.safeParse(await request.json().catch(() => null))
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 })
  }

  const documentId = getDocumentId(parsed.data.file)
  if (!documentId) {
    return NextResponse.json({ error: "Invalid documentId" }, { status: 400 })
  }

  try {
    if (parsed.data.action === "delete") {
      await deleteStrapiMirror(documentId)
      return new Response(null, { status: 204 })
    }

    const file = normalizeStrapiFile(parsed.data.file)
    if (!file) {
      return NextResponse.json({ error: "Invalid file" }, { status: 400 })
    }

    const item = await upsertStrapiMedia(file)
    return NextResponse.json({ item })
  } catch (error) {
    if (error instanceof MediaError) {
      return NextResponse.json({ error: error.message }, { status: 409 })
    }
    throw error
  }
}
