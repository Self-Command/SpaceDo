"use client"

import { useRef, useState } from "react"

import { penScratchSound } from "@/lib/soundcn/pen-scratch"
import { cn } from "@/lib/utils"
import { useSound } from "@/hooks/soundcn/use-sound"
import { useDrawProgress } from "@/hooks/use-draw-progress"

/**
 * Handwritten "SpaceDo" that inks itself in the first time it is seen. The draw
 * is driven by requestAnimationFrame and stops at the end, so it never loops.
 * Clicking signs again and plays the pen scratch.
 */
export function BrandSignature({
  className,
  interactive = true,
}: {
  className?: string
  interactive?: boolean
}) {
  const ref = useRef<HTMLSpanElement>(null)
  const [run, setRun] = useState(0)
  const { progress } = useDrawProgress(ref, { run })
  const [play] = useSound(penScratchSound, { volume: 0.35 })

  const handleSignAgain = () => {
    setRun((value) => value + 1)
    play()
  }

  return (
    <span
      ref={ref}
      role={interactive ? "button" : undefined}
      tabIndex={interactive ? 0 : undefined}
      aria-label={interactive ? "Sign again" : undefined}
      onClick={interactive ? handleSignAgain : undefined}
      onKeyDown={
        interactive
          ? (event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault()
                handleSignAgain()
              }
            }
          : undefined
      }
      className={cn(
        "inline-flex w-fit select-none",
        interactive && "cursor-pointer"
      )}
    >
      <span
        style={{ clipPath: `inset(0 ${(1 - progress) * 100}% 0 0)` }}
        className={cn(
          "inline-block -rotate-3 font-handwritten text-blue-900",
          "dark:text-foreground",
          className ?? "text-3xl/none"
        )}
      >
        SpaceDo
      </span>
    </span>
  )
}
