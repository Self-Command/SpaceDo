import { BRAND_NAME } from "@/config/brand"

export { BRAND_NAME }

// A system stack, not the site webfont: the exported SVG string is pasted
// outside the site, where the webfont is not available.
export const WORDMARK_FONT_FAMILY =
  "var(--font-logo, ui-sans-serif), system-ui, -apple-system, 'Segoe UI', sans-serif"

const VIEWBOX_WIDTH = 2048
const VIEWBOX_HEIGHT = 256
const TEXT_LENGTH = 2000
const FONT_SIZE = 200

export function BrandWordmark(props: React.ComponentProps<"svg">) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
      aria-hidden
      {...props}
    >
      <text
        x={VIEWBOX_WIDTH / 2}
        y={VIEWBOX_HEIGHT / 2}
        fill="currentColor"
        style={{ fontFamily: WORDMARK_FONT_FAMILY }}
        fontSize={FONT_SIZE}
        fontWeight={600}
        textAnchor="middle"
        dominantBaseline="central"
        textLength={TEXT_LENGTH}
        lengthAdjust="spacingAndGlyphs"
      >
        {BRAND_NAME}
      </text>
    </svg>
  )
}

export function getWordmarkSVG() {
  return `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}"><text x="${VIEWBOX_WIDTH / 2}" y="${VIEWBOX_HEIGHT / 2}" fill="currentColor" font-family="${WORDMARK_FONT_FAMILY}" font-size="${FONT_SIZE}" font-weight="600" text-anchor="middle" dominant-baseline="central" textLength="${TEXT_LENGTH}" lengthAdjust="spacingAndGlyphs">${BRAND_NAME}</text></svg>`
}
