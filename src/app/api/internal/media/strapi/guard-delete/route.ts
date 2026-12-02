import { NextResponse } from "next/server"
import { z } from "zod"

import { getStrapiMirrorUsage } from "@/features/media/data/media"
import {
  STRAPI_INTERNAL_SECRET_HEADER,
  verifyStrapiInternalSecret,
} from "@/features/media/lib/internal-auth"

const bodySchema = z.object({
  documentId: z.string().trim().min(1).max(200),
})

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

  const usage = await getStrapiMirrorUsage(parsed.data.documentId)
  if (usage.usageCount > 0) {
    return NextResponse.json(
      {
        error: "This file is referenced by site content.",
        usageCount: usage.usageCount,
      },
      { status: 409 }
    )
  }

  return new Response(null, { status: 204 })
}
