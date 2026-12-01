export type SecurityHeader = {
  key: string
  value: string
}

export const PUBLIC_ASSET_CACHE_CONTROL =
  "public, max-age=3600, s-maxage=31536000"

export const PUBLIC_ASSET_DIRECTORIES = [
  "/images",
  "/fonts",
  "/audio",
  "/sounds",
] as const

export function buildContentSecurityPolicy({
  isDevelopment,
}: {
  isDevelopment: boolean
}) {
  const developmentScriptSources = isDevelopment ? ["'unsafe-eval'"] : []
  const developmentConnectSources = isDevelopment ? ["ws:"] : []

  return [
    "default-src 'self'",
    [
      "script-src 'self' 'unsafe-inline' data:",
      "https://cdn.carbonads.com",
      "https://srv.carbonads.net",
      ...developmentScriptSources,
    ].join(" "),
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob: https:",
    "font-src 'self' data:",
    [
      "connect-src 'self'",
      "https://api.openpanel.dev",
      "https://*.openpanel.dev",
      "https://cdn.carbonads.com",
      "https://v1.hitokoto.cn",
      ...developmentConnectSources,
    ].join(" "),
    "media-src 'self' blob: https:",
    "worker-src 'self' blob:",
    "frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'self'",
    "manifest-src 'self'",
    ...(isDevelopment ? [] : ["upgrade-insecure-requests"]),
  ].join("; ")
}

export function getSecurityHeaders({
  isDevelopment,
}: {
  isDevelopment: boolean
}): SecurityHeader[] {
  return [
    {
      key: "Content-Security-Policy",
      value: buildContentSecurityPolicy({ isDevelopment }),
    },
    ...(isDevelopment
      ? []
      : [
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ]),
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "SAMEORIGIN" },
    {
      key: "Referrer-Policy",
      value: "strict-origin-when-cross-origin",
    },
    {
      key: "Permissions-Policy",
      value: "camera=(), microphone=(), geolocation=(), browsing-topics=()",
    },
  ]
}
