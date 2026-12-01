import { NextResponse, type NextRequest } from "next/server"

import { getWakatimeSnapshot } from "@/features/wakatime/lib/fetch-wakatime"
import { parseWakatimeRange } from "@/features/wakatime/lib/ranges"

export const dynamic = "force-dynamic"

export async function GET(request: NextRequest) {
  const range = parseWakatimeRange(request.nextUrl.searchParams.get("range"))
  const result = await getWakatimeSnapshot(range)

  if (result.status === "not-configured") {
    return NextResponse.json(
      { error: "WakaTime is not configured" },
      { status: 503 }
    )
  }

  if (result.status === "upstream-error") {
    return NextResponse.json(
      { error: "WakaTime is unavailable" },
      { status: 502 }
    )
  }

  return NextResponse.json({ data: result.snapshot })
}
