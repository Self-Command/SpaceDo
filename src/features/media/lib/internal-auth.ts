import { timingSafeEqual } from "node:crypto"

export const STRAPI_INTERNAL_SECRET_HEADER = "x-spacedo-media-bridge"

export function verifyStrapiInternalSecret(value: string | null | undefined) {
  const expected = process.env.STRAPI_MEDIA_INTERNAL_SECRET?.trim()
  const received = value?.trim()
  if (!expected || !received) return false

  const expectedBuffer = Buffer.from(expected)
  const receivedBuffer = Buffer.from(received)
  if (expectedBuffer.length !== receivedBuffer.length) return false

  return timingSafeEqual(expectedBuffer, receivedBuffer)
}
