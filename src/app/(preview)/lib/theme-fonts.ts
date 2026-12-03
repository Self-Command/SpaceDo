import type { RegistryItem } from "shadcn/schema"

export const THEME_FONT_LINK_ID = "theme-font"

export const FONT_VAR_KEYS = [
  "font-sans",
  "font-mono",
  "font-serif",
  "font-heading",
] as const

const GENERIC_FONTS = [
  "sans-serif",
  "serif",
  "monospace",
  "system-ui",
  "ui-sans-serif",
  "ui-serif",
  "ui-monospace",
  "georgia",
  "courier new",
  "times new roman",
] as const

const LOCAL_FONT_VARIABLES: Record<string, string> = {
  geist: "var(--font-geist-sans)",
  "geist serif": "var(--font-geist-serif)",
  "geist mono": "var(--font-paper-mono)",
  inter: "var(--font-inter)",
  manrope: "var(--font-manrope)",
  "space grotesk": "var(--font-space-grotesk)",
  "bricolage grotesque": "var(--font-bricolage)",
  "playfair display": "var(--font-playfair)",
  "instrument serif": "var(--font-instrument-serif)",
  syne: "var(--font-syne)",
  monoton: "var(--font-monoton)",
  "jetbrains mono": "var(--font-jetbrains-mono)",
  "space mono": "var(--font-space-mono)",
  caveat: "var(--font-caveat)",
  "dancing script": "var(--font-dancing-script)",
  "great vibes": "var(--font-great-vibes)",
  allura: "var(--font-allura)",
  "mrs saint delafield": "var(--font-mrs-saint-delafield)",
  "alex brush": "var(--font-alex-brush)",
  kalam: "var(--font-kalam)",
  "ma shan zheng": "var(--font-ma-shan-zheng)",
}

function localFontValue(value: string) {
  const family = parseFontFamily(value)
  return family
    ? (LOCAL_FONT_VARIABLES[family.toLowerCase()] ?? value)
    : value
}

export function extractFontVarsFromTheme(
  theme: RegistryItem
): Map<string, string> {
  const result = new Map<string, string>()
  const cssVars = theme.cssVars ?? {}

  for (const source of [cssVars.theme, cssVars.light]) {
    if (!source) continue

    for (const key of FONT_VAR_KEYS) {
      const value = source[key]
      if (typeof value === "string" && value.trim() && !result.has(key)) {
        result.set(key, localFontValue(value))
      }
    }
  }
  return result
}

export function applyThemeFonts(
  doc: Document,
  _theme: RegistryItem,
  linkId: string
): void {
  const existing = doc.getElementById(linkId)
  if (existing) {
    existing.remove()
  }
}

function parseFontFamily(value: string): string | null {
  const trimmed = value.trim()
  if (!trimmed) return null

  const match = trimmed.match(/^["']?([^,"']+)/)
  const name = match ? match[1].trim() : trimmed.split(",")[0]?.trim()
  if (!name) return null

  if (GENERIC_FONTS.includes(name.toLowerCase())) return null

  return name
}
