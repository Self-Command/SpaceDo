export function isWakatimeConfigured(
  env: { WAKATIME_API_KEY?: string } = process.env as {
    WAKATIME_API_KEY?: string
  }
) {
  return Boolean(env.WAKATIME_API_KEY?.trim())
}
