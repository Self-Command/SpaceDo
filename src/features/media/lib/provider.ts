import type { MediaProvider } from "../types"

export function resolveMediaProvider(
  provider: string | null | undefined
): MediaProvider {
  return provider === "strapi" ? "strapi" : "local"
}
