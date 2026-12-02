import "server-only"

import type { WakatimeFetchResult } from "../types"
import { isWakatimeConfigured } from "./config"
import { mapWakatimeResponse } from "./mapping"
import { getWakatimeStatsUrl, type WakatimeRange } from "./ranges"

export const WAKATIME_REVALIDATE_SECONDS = 3600

export async function getWakatimeSnapshot(
  range: WakatimeRange,
  configuredApiKey?: string
): Promise<WakatimeFetchResult> {
  const apiKey =
    configuredApiKey?.trim() || process.env.WAKATIME_API_KEY?.trim()
  if (!isWakatimeConfigured(apiKey)) {
    return { status: "not-configured" }
  }

  try {
    const response = await fetch(getWakatimeStatsUrl(range), {
      headers: {
        Authorization: `Basic ${Buffer.from(apiKey!).toString("base64")}`,
        Accept: "application/json",
      },
      next: {
        revalidate: WAKATIME_REVALIDATE_SECONDS,
        tags: ["wakatime"],
      },
    })

    if (!response.ok) {
      return { status: "upstream-error", statusCode: response.status }
    }

    const snapshot = mapWakatimeResponse(await response.json(), range)
    return snapshot ? { status: "ok", snapshot } : { status: "upstream-error" }
  } catch {
    return { status: "upstream-error" }
  }
}
