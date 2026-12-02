import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"
import { createOpenAICompatible } from "@ai-sdk/openai-compatible"
import { generateText } from "ai"

import { getAdminSession } from "@/features/admin/lib/session"
import { getResolvedAIProviderConfig } from "@/features/site-config/ai-provider"

export async function POST(req: NextRequest) {
  const session = await getAdminSession()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 })
  }

  const config = await getResolvedAIProviderConfig()
  if (!config.apiKey) {
    return NextResponse.json(
      { error: "AI is not configured." },
      { status: 503 }
    )
  }

  const { instructions, model, prompt, system } = (await req.json()) as {
    instructions?: string
    model?: string
    prompt: string
    system?: string
  }

  const modelId = model?.trim() || config.model
  if (!modelId) {
    return NextResponse.json(
      { error: "Select an AI model in Settings." },
      { status: 400 }
    )
  }

  const provider = createOpenAICompatible({
    apiKey: config.apiKey,
    baseURL: config.endpoint,
    name: "spacedo-ai",
  })

  try {
    const result = await generateText({
      abortSignal: req.signal,
      instructions: instructions ?? system,
      maxOutputTokens: 50,
      model: provider(modelId),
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
