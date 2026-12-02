import "server-only"

import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from "node:crypto"

import {
  getSiteConfigValue,
  setSiteConfigValue,
  SITE_CONFIG_KEYS,
} from "./values"

export type ServerAIProviderRecord = {
  apiKey?: string
  endpoint?: string
  model?: string
}

export type PublicAIProviderSettings = {
  endpoint: string
  hasApiKey: boolean
  model: string
}

const DEFAULT_ENDPOINT = "https://openrouter.ai/api/v1"

function getEncryptionKey() {
  const secret = process.env.BETTER_AUTH_SECRET?.trim()
  if (!secret) throw new Error("BETTER_AUTH_SECRET is not configured")

  return createHash("sha256").update(secret).digest()
}

function encrypt(value: string) {
  const iv = randomBytes(12)
  const cipher = createCipheriv("aes-256-gcm", getEncryptionKey(), iv)
  const encrypted = Buffer.concat([
    cipher.update(value, "utf8"),
    cipher.final(),
  ])

  return [
    iv.toString("base64"),
    cipher.getAuthTag().toString("base64"),
    encrypted.toString("base64"),
  ].join(".")
}

function decrypt(value: string) {
  const [ivValue, tagValue, encryptedValue] = value.split(".")
  if (!ivValue || !tagValue || !encryptedValue) return ""

  try {
    const decipher = createDecipheriv(
      "aes-256-gcm",
      getEncryptionKey(),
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

export async function getAIProviderRecord() {
  return getSiteConfigValue<ServerAIProviderRecord>(SITE_CONFIG_KEYS.aiProvider)
}

export async function getPublicAIProviderSettings(): Promise<PublicAIProviderSettings> {
  const record = await getAIProviderRecord().catch(() => null)
  const encryptedKey = record?.apiKey ?? ""

  return {
    endpoint: record?.endpoint?.trim() || DEFAULT_ENDPOINT,
    hasApiKey: Boolean(encryptedKey && decrypt(encryptedKey)),
    model: record?.model?.trim() ?? "",
  }
}

export async function getResolvedAIProviderConfig() {
  const record = await getAIProviderRecord().catch(() => null)
  const storedKey = record?.apiKey ? decrypt(record.apiKey) : ""

  return {
    apiKey: storedKey || process.env.OPENROUTER_API_KEY?.trim() || "",
    endpoint:
      record?.endpoint?.trim() ||
      process.env.EDITOR_AI_BASE_URL?.trim() ||
      DEFAULT_ENDPOINT,
    model:
      record?.model?.trim() || process.env.EDITOR_MODEL_OVERRIDE?.trim() || "",
  }
}

export async function saveAIProviderSettings(input: {
  apiKey?: string
  endpoint: string
  model: string
}) {
  const current = await getAIProviderRecord()
  const nextApiKey = input.apiKey?.trim()

  await setSiteConfigValue(SITE_CONFIG_KEYS.aiProvider, {
    ...current,
    endpoint: input.endpoint.trim().replace(/\/+$/, ""),
    model: input.model.trim(),
    apiKey: nextApiKey ? encrypt(nextApiKey) : (current?.apiKey ?? ""),
  })
}
