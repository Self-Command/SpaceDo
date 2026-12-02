import { NextResponse } from "next/server"
import { z } from "zod"

import { getAdminSession } from "@/features/admin/lib/session"
import {
  fetchChatModels,
  normalizeChatEndpoint,
} from "@/features/chat/lib/models"
import { getContentConfig } from "@/features/portfolio/data/queries"

export const runtime = "nodejs"

const requestSchema = z.object({
  apiKey: z.string().trim().optional(),
  endpoint: z.string().trim().optional(),
  refresh: z.boolean().optional(),
})

export async function POST(request: Request) {
  const session = await getAdminSession()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 })
  }

  let body: unknown = {}
  try {
    body = await request.json()
  } catch {
    // An empty body uses the saved chat configuration.
  }

  const parsed = requestSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 })
  }

  let chat = null
  try {
    chat = (await getContentConfig()).chat
  } catch {
    // Report the missing provider configuration below.
  }

  const endpoint = normalizeChatEndpoint(parsed.data.endpoint || chat?.endpoint)
  const apiKey =
    parsed.data.apiKey ||
    chat?.apiKey ||
    process.env.OPENROUTER_API_KEY?.trim() ||
    ""

  if (!apiKey) {
    return NextResponse.json(
      { error: "Configure the API key first." },
      { status: 503 }
    )
  }

  try {
    const models = await fetchChatModels(endpoint, apiKey, {
      refresh: parsed.data.refresh,
    })
    return NextResponse.json({
      count: models.length,
      models,
    })
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Could not load models.",
      },
      { status: 502 }
    )
  }
}
