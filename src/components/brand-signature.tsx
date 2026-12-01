"use client"

import { useRef, useState } from "react"
import { useTranslations } from "next-intl"

import { penScratchSound } from "@/lib/soundcn/pen-scratch"
import { cn } from "@/lib/utils"
import { useSound } from "@/hooks/soundcn/use-sound"
import { useDrawProgress } from "@/hooks/use-draw-progress"

/**
 * Handwritten "SpaceDo". With `loop` it writes itself, holds, then starts over
 * forever, which is how the footer uses it. Clicking signs again immediately
 * and plays the pen scratch.
 */
export function BrandSignature({
  className,
  interactive = true,
  loop = false,
  hold = 700,
  text = "SpaceDo",
}: {
  className?: string
  interactive?: boolean
  loop?: boolean
  hold?: number
  text?: string
}) {
  const t = useTranslations("common")
  const ref = useRef<HTMLSpanElement>(null)
  const [run, setRun] = useState(0)
  const { progress } = useDrawProgress(ref, { run, loop, hold })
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
      aria-label={interactive ? t("signAgain") : undefined}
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
        {text}
      </span>
    </span>
  )
}
