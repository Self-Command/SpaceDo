"use client"

import { useRef } from "react"

import { BrandMarkOutline } from "@/components/brand-mark"

const DESIGN_WIDTH = 556
const DESIGN_HEIGHT = 354

/**
 * The hero panel is a drafting sheet: an 8px sub-grid with a 40px major grid,
 * registration ticks, dashed centrelines, and the mark drawn as outlines. A
 * hairline sweeps across once on load. On fine pointers a crosshair follows the
 * cursor with a coordinate readout.
 */
export function BrandMarkIsometric() {
  const overlayRef = useRef<HTMLDivElement>(null)
  const readoutRef = useRef<HTMLSpanElement>(null)

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    const overlay = overlayRef.current
    if (!overlay || event.pointerType !== "mouse") return

    const rect = event.currentTarget.getBoundingClientRect()
    const x = event.clientX - rect.left
    const y = event.clientY - rect.top

    overlay.style.setProperty("--px", `${x}px`)
    overlay.style.setProperty("--py", `${y}px`)
    overlay.dataset.active = "true"

    if (readoutRef.current) {
      const designX = Math.round((x / rect.width) * DESIGN_WIDTH)
      const designY = Math.round((y / rect.height) * DESIGN_HEIGHT)
      readoutRef.current.textContent = `x ${designX} · y ${designY}`
    }
  }

  const handlePointerLeave = () => {
    if (overlayRef.current) overlayRef.current.dataset.active = "false"
  }

  return (
    <div
      className="relative flex aspect-556/354 w-full items-center justify-center overflow-hidden"
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      <div className="absolute inset-0 sheet-grid" aria-hidden />

      {/* Centrelines */}
      <span
        className="absolute inset-y-0 left-1/2 border-l border-dashed border-dimension/40"
        aria-hidden
      />
      <span
        className="absolute inset-x-0 top-1/2 border-t border-dashed border-dimension/40"
        aria-hidden
      />

      {/* Registration ticks */}
      <span
        className="absolute top-2 left-2 size-2 border-t border-l border-dimension"
        aria-hidden
      />
      <span
        className="absolute top-2 right-2 size-2 border-t border-r border-dimension"
        aria-hidden
      />
      <span
        className="absolute bottom-2 left-2 size-2 border-b border-l border-dimension"
        aria-hidden
      />
      <span
        className="absolute right-2 bottom-2 size-2 border-r border-b border-dimension"
        aria-hidden
      />

      <BrandMarkOutline className="relative w-1/4 text-dimension-foreground/80" />

      <span className="absolute right-3 bottom-2 font-mono text-[10px] tracking-wider text-muted-foreground/60 tabular-nums">
        SHEET 01 · {DESIGN_WIDTH}×{DESIGN_HEIGHT}
      </span>

      <span
        className="sheet-sweep pointer-events-none absolute inset-y-0 left-0 w-px bg-foreground/20"
        aria-hidden
      />

      {/* Inspector: fine pointers only, no paint work on touch */}
      <div
        ref={overlayRef}
        data-active="false"
        className="pointer-events-none absolute inset-0 hidden opacity-0 transition-opacity duration-150 data-[active=true]:opacity-100 pointer-fine:block"
        aria-hidden
      >
        <span
          className="absolute inset-y-0 border-l border-dimension-foreground/50"
          style={{ left: "var(--px, 50%)" }}
        />
        <span
          className="absolute inset-x-0 border-t border-dimension-foreground/50"
          style={{ top: "var(--py, 50%)" }}
        />
        <span
          ref={readoutRef}
          className="absolute font-mono text-[10px] text-muted-foreground tabular-nums"
          style={{
            left: "calc(var(--px, 50%) + 6px)",
            top: "calc(var(--py, 50%) + 6px)",
          }}
        />
      </div>
    </div>
  )
}
