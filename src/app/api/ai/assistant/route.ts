import type { NextRequest } from "next/server"
import { NextResponse } from "next/server"
import { createOpenAICompatible } from "@ai-sdk/openai-compatible"
import { frontendTools, type FrontendTools } from "@assistant-ui/ai-sdk"
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  stepCountIs,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from "ai"

import {
  DEFAULT_AI_ENDPOINT,
  normalizeAIEndpoint,
} from "@/registry/components/editor/ai-provider"
import { getAdminSession } from "@/features/admin/lib/session"
import { getResolvedAIProviderConfig } from "@/features/site-config/ai-provider"

export const maxDuration = 60
export const runtime = "nodejs"

type AssistantRequest = {
  aiProvider?: {
    apiKey?: string
    endpoint?: string
    model?: string
  }
  messages?: UIMessage[]
  system?: string
  tools?: FrontendTools
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession()
  if (!session) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 })
  }

  let body: AssistantRequest
  try {
    body = (await req.json()) as AssistantRequest
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 })
  }

  if (!Array.isArray(body.messages)) {
    return NextResponse.json(
      { error: "Messages are required." },
      { status: 400 }
    )
  }

  const storedConfig = await getResolvedAIProviderConfig()
  const apiKey = body.aiProvider?.apiKey?.trim() || storedConfig.apiKey
  const endpoint = normalizeAIEndpoint(
    body.aiProvider?.endpoint || storedConfig.endpoint || DEFAULT_AI_ENDPOINT
  )
  const modelId = body.aiProvider?.model?.trim() || storedConfig.model

  if (!apiKey) {
    return NextResponse.json(
      { error: "AI is not configured. Add an API key in AI settings." },
      { status: 503 }
    )
  }

  if (!modelId) {
    return NextResponse.json(
      { error: "Select an AI model in AI settings." },
      { status: 400 }
    )
  }

  try {
    const provider = createOpenAICompatible({
      apiKey,
      baseURL: endpoint,
      name: "spacedo-ai-assistant",
    })
    const model = provider(modelId)
    const tools = frontendTools(body.tools ?? {})

    const result = streamText({
      abortSignal: req.signal,
      instructions: body.system,
      messages: await convertToModelMessages(body.messages, { tools }),
      model,
      stopWhen: stepCountIs(8),
      tools,
    })

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({ stream: result.stream }),
    })
  } catch {
    return NextResponse.json(
      { error: "The AI provider request failed." },
      { status: 502 }
    )
  }
}
