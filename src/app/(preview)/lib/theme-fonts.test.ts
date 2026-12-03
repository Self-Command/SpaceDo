import { describe, expect, it } from "vitest"
import type { RegistryItem } from "shadcn/schema"

import { extractFontVarsFromTheme } from "./theme-fonts"

function themeWithFonts(fontSans: string, fontMono = fontSans): RegistryItem {
  return {
    name: "test-theme",
    type: "registry:style",
    cssVars: {
      theme: {
        "font-sans": fontSans,
        "font-mono": fontMono,
      },
    },
  }
}

describe("preview theme fonts", () => {
  it("maps known families to self-hosted font variables", () => {
    const vars = extractFontVarsFromTheme(
      themeWithFonts('"Inter", sans-serif', '"JetBrains Mono", monospace')
    )

    expect(vars.get("font-sans")).toBe("var(--font-inter)")
    expect(vars.get("font-mono")).toBe("var(--font-jetbrains-mono)")
  })

  it("keeps unknown families without making a remote request", () => {
    const vars = extractFontVarsFromTheme(
      themeWithFonts('"Custom Font", sans-serif')
    )

    expect(vars.get("font-sans")).toBe('"Custom Font", sans-serif')
  })
})
