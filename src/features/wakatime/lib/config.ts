export function isWakatimeConfigured(apiKey?: string) {
  return Boolean(apiKey?.trim() || process.env.WAKATIME_API_KEY?.trim())
}
