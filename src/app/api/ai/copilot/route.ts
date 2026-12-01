import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"
import { createOpenRouter } from "@openrouter/ai-sdk-provider"
import { generateText } from "ai"

import { getAdminSession } from "@/features/admin/lib/session"

export async function POST(req: NextRequest) {
  const session = await getAdminSession()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 })
  }

  const apiKey = process.env.OPENROUTER_API_KEY
  if (!apiKey) {
    return NextResponse.json(
      { error: "AI is not configured." },
      { status: 503 }
    )
  }

  const {
    instructions,
    model = "gpt-4o-mini",
    prompt,
    system,
  } = (await req.json()) as {
    instructions?: string
    model?: string
    prompt: string
    system?: string
  }

  const modelId = model.includes("/") ? model : `openai/${model}`
  const openRouter = createOpenRouter({ apiKey })

  try {
    const result = await generateText({
      abortSignal: req.signal,
      instructions: instructions ?? system,
      maxOutputTokens: 50,
      model: openRouter(modelId),
      prompt,
      temperature: 0.7,
    })

    return NextResponse.json(result)
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") {
      return NextResponse.json(null, { status: 408 })
    }

    return NextResponse.json(
      { error: "Failed to process AI request" },
      { status: 500 }
    )
  }
}
