import "server-only"

import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from "node:crypto"

const PREFIX = "enc:v1:"

function getKey() {
  const secret = process.env.BETTER_AUTH_SECRET?.trim()
  if (!secret || secret.length < 32) return null
  return createHash("sha256").update(secret).digest()
}

export function encryptSecret(value: string) {
  const key = getKey()
  if (!key || !value.trim()) return value

  const iv = randomBytes(12)
  const cipher = createCipheriv("aes-256-gcm", key, iv)
  const encrypted = Buffer.concat([
    cipher.update(value, "utf8"),
    cipher.final(),
  ])

  return `${PREFIX}${iv.toString("base64")}.${cipher.getAuthTag().toString("base64")}.${encrypted.toString("base64")}`
}

export function decryptSecret(value: string) {
  if (!value.startsWith(PREFIX)) return value

  const key = getKey()
  if (!key) return ""

  const [ivValue, tagValue, encryptedValue] = value
    .slice(PREFIX.length)
    .split(".")
  if (!ivValue || !tagValue || !encryptedValue) return ""

  try {
    const decipher = createDecipheriv(
      "aes-256-gcm",
      key,
      Buffer.from(ivValue, "base64")
    )
    decipher.setAuthTag(Buffer.from(tagValue, "base64"))

    return Buffer.concat([
      decipher.update(Buffer.from(encryptedValue, "base64")),
      decipher.final(),
    ]).toString("utf8")
  } catch {
    return ""
  }
}

export function encryptContentSecrets<T extends Record<string, unknown>>(
  config: T
): T {
  const next = structuredClone(config) as {
    analytics?: Record<string, unknown>
    chat?: Record<string, unknown>
  }

  if (next.analytics) {
    next.analytics.openpanelClientSecret = encryptSecret(
      String(next.analytics.openpanelClientSecret ?? "")
    )
    next.analytics.wakatimeApiKey = encryptSecret(
      String(next.analytics.wakatimeApiKey ?? "")
    )
  }

  if (next.chat) {
    next.chat.apiKey = encryptSecret(String(next.chat.apiKey ?? ""))
  }

  return next as T
}

export function decryptContentSecrets<T extends Record<string, unknown>>(
  config: T
): T {
  const next = structuredClone(config) as {
    analytics?: Record<string, unknown>
    chat?: Record<string, unknown>
  }

  if (next.analytics) {
    next.analytics.openpanelClientSecret = decryptSecret(
      String(next.analytics.openpanelClientSecret ?? "")
    )
    next.analytics.wakatimeApiKey = decryptSecret(
      String(next.analytics.wakatimeApiKey ?? "")
    )
  }

  if (next.chat) {
    next.chat.apiKey = decryptSecret(String(next.chat.apiKey ?? ""))
  }

  return next as T
}
