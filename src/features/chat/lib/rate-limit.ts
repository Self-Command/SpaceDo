export function createRateLimiter({
  requests,
  windowMs,
  now = Date.now,
}: {
  requests: number
  windowMs: number
  now?: () => number
}) {
  const buckets = new Map<string, { count: number; windowStart: number }>()

  return {
    check(ip: string) {
      const current = now()
      const existing = buckets.get(ip)

      if (!existing || current - existing.windowStart >= windowMs) {
        buckets.set(ip, { count: 1, windowStart: current })
        return { allowed: true, retryAfter: 0 }
      }

      const retryAfter = Math.ceil(
        (windowMs - (current - existing.windowStart)) / 1_000
      )
      if (existing.count >= requests) {
        return { allowed: false, retryAfter }
      }

      existing.count += 1
      return { allowed: true, retryAfter }
    },
  }
}

export function getClientIp(request: Request) {
  const forwarded = request.headers.get("x-forwarded-for")
  if (forwarded) {
    const [client] = forwarded.split(",")
    if (client?.trim()) return client.trim()
  }

  return request.headers.get("x-real-ip")?.trim() || "unknown"
}
