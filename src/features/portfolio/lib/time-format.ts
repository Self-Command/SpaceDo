export type ClockOffsetLabels = {
  same: string
  aheadHours: string
  behindHours: string
}

export function getClockOrder(locale: string): "period-time" | "time-period" {
  return locale.startsWith("zh") ? "period-time" : "time-period"
}

export function formatClockOffset(
  labels: ClockOffsetLabels,
  hours: number,
  isAhead: boolean
): string {
  if (hours < 1) {
    return ` // ${labels.same}`
  }

  const template = isAhead ? labels.aheadHours : labels.behindHours

  return ` // ${template.replace("{hours}", String(Math.floor(hours)))}`
}
