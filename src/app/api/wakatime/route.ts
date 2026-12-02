import { NextResponse, type NextRequest } from "next/server"

import { getContentConfig } from "@/features/portfolio/data/queries"
import { getWakatimeSnapshot } from "@/features/wakatime/lib/fetch-wakatime"
import { parseWakatimeRange } from "@/features/wakatime/lib/ranges"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  const range = parseWakatimeRange(request.nextUrl.searchParams.get("range"))
  const config = await getContentConfig()
  const result =
    !config.analytics.enabled || !config.analytics.wakatimeEnabled
      ? ({ status: "disabled" } as const)
      : await getWakatimeSnapshot(range, config.analytics.wakatimeApiKey)

  if (result.status === "not-configured") {
    return NextResponse.json(
      { error: "WakaTime is not configured" },
      { status: 503 }
    )
  }

  if (result.status === "disabled") {
    return NextResponse.json({ error: "WakaTime is disabled" }, { status: 503 })
  }

  if (result.status === "upstream-error") {
    return NextResponse.json(
      { error: "WakaTime is unavailable" },
      { status: 502 }
    )
  }

  return NextResponse.json({ data: result.snapshot })
}
