"use client"

import { useId, useRef } from "react"

import { cn } from "@/lib/utils"
import { useDrawProgress } from "@/hooks/use-draw-progress"

/**
 * "SpaceDo" drawn in the site's 5x7 pixel grid. It reveals one column at a time
 * through a clip rectangle driven by requestAnimationFrame, so it draws once
 * and stops.
 */
const GLYPHS: Record<string, string[]> = {
  S: [".XXX.", "X....", "X....", ".XXX.", "....X", "....X", ".XXX."],
  p: [".....", "XXXX.", "X...X", "X...X", "XXXX.", "X....", "X...."],
  a: [".....", ".XXX.", "....X", ".XXXX", "X...X", ".XXXX", "....."],
  c: [".....", ".XXX.", "X....", "X....", "X....", ".XXX.", "....."],
  e: [".....", ".XXX.", "X...X", "XXXXX", "X....", ".XXX.", "....."],
  D: ["XXXX.", "X...X", "X...X", "X...X", "X...X", "XXXX.", "....."],
  o: [".....", ".XXX.", "X...X", "X...X", "X...X", ".XXX.", "....."],
}

const TEXT = "SpaceDo"
const GLYPH_WIDTH = 5
const GLYPH_HEIGHT = 7
const GLYPH_GAP = 1
const WIDTH = TEXT.length * GLYPH_WIDTH + (TEXT.length - 1) * GLYPH_GAP

const RECTS = [...TEXT].flatMap((character, index) => {
  const glyph = GLYPHS[character]
  if (!glyph) return []
  const offsetX = index * (GLYPH_WIDTH + GLYPH_GAP)

  return glyph.flatMap((row, y) =>
    [...row].flatMap((cell, x) =>
      cell === "X"
        ? [
            {
              key: `${character}-${x}-${y}`,
              x: offsetX + x,
              y,
            },
          ]
        : []
    )
  )
})

export function PixelSignature({ className }: { className?: string }) {
  const ref = useRef<SVGSVGElement>(null)
  const { progress } = useDrawProgress(ref, { duration: 1200 })
  const clipId = `pixel-signature-${useId().replace(/[^a-zA-Z0-9]/g, "")}`

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${WIDTH} ${GLYPH_HEIGHT}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label="SpaceDo"
      className={cn("w-auto shrink-0", className)}
    >
      <defs>
        <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
          <rect x="0" y="0" width={WIDTH * progress} height={GLYPH_HEIGHT} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`} fill="currentColor">
        {RECTS.map((rect) => (
          <rect key={rect.key} x={rect.x} y={rect.y} width={1} height={1} />
        ))}
      </g>
    </svg>
  )
}
