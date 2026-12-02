import { NextResponse } from "next/server"
import { z } from "zod"

import { normalizeAIEndpoint } from "@/registry/components/editor/ai-provider"
import { getAdminSession } from "@/features/admin/lib/session"
import { getResolvedAIProviderConfig } from "@/features/site-config/ai-provider"

export const runtime = "nodejs"

const requestSchema = z.object({
  endpoint: z.string().trim().optional(),
  apiKey: z.string().trim().optional(),
})

type ModelPayload = {
  id?: unknown
  name?: unknown
  model?: unknown
}

function readModels(payload: unknown) {
  if (Array.isArray(payload)) return payload
  if (!payload || typeof payload !== "object") return []

  const value = payload as {
    data?: unknown
    models?: unknown
  }

  if (Array.isArray(value.data)) return value.data
  if (Array.isArray(value.models)) return value.models

  return []
}

function toModelId(model: unknown) {
  if (typeof model === "string") return model.trim()
  if (!model || typeof model !== "object") return ""

  const value = model as ModelPayload
  return (
    [value.id, value.name, value.model]
      .find((candidate): candidate is string => typeof candidate === "string")
      ?.trim() ?? ""
  )
}

export async function POST(request: Request) {
  const session = await getAdminSession()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 })
  }

  const parsed = requestSchema.safeParse(await request.json())
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 })
  }

  const storedConfig = await getResolvedAIProviderConfig()
  const endpoint = normalizeAIEndpoint(
    parsed.data.endpoint || storedConfig.endpoint
  )
  const apiKey = parsed.data.apiKey || storedConfig.apiKey
  if (!endpoint || !apiKey) {
    return NextResponse.json(
      { error: "Configure the AI endpoint and API key first." },
      { status: 503 }
    )
  }
  let url: URL

  try {
    url = new URL(`${endpoint}/models`)
  } catch {
    return NextResponse.json(
      { error: "The endpoint is not a valid URL." },
      { status: 400 }
    )
  }

  if (!["http:", "https:"].includes(url.protocol)) {
    return NextResponse.json(
      { error: "The endpoint must use HTTP or HTTPS." },
      { status: 400 }
    )
  }

  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 15_000)

  try {
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        Accept: "application/json",
      },
      signal: controller.signal,
      cache: "no-store",
    })

    if (!response.ok) {
      const message =
        response.status === 401 || response.status === 403
          ? "The provider rejected the API key."
          : `The provider returned HTTP ${response.status}.`
      return NextResponse.json({ error: message }, { status: 502 })
    }

    const models = [
      ...new Set(
        readModels(await response.json())
          .map(toModelId)
          .filter(Boolean)
      ),
    ].sort((a, b) => a.localeCompare(b))

    return NextResponse.json({ models })
  } catch (error) {
    const message =
      error instanceof Error && error.name === "AbortError"
        ? "The provider timed out."
        : "Could not reach the provider."
    return NextResponse.json({ error: message }, { status: 502 })
  } finally {
    clearTimeout(timeout)
  }
}
