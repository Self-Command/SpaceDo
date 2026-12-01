"use client"

import { useEffect } from "react"
import { useReducedMotion } from "motion/react"

import { useClickSound } from "@/hooks/soundcn/use-click-sound"
import { useSoundEnabled } from "@/hooks/use-sound-enabled"

/**
 * Plays a quiet tick on links from the document level, so server-rendered
 * links do not need a client wrapper. Add `data-sound="off"` to opt out.
 */
export function LinkClickSound() {
  const [soundEnabled] = useSoundEnabled()
  const shouldReduceMotion = useReducedMotion()
  const [click] = useClickSound()

  useEffect(() => {
    if (!soundEnabled || shouldReduceMotion) return

    const handleClick = (event: MouseEvent) => {
      if (event.defaultPrevented || !(event.target instanceof Element)) return

      const link = event.target.closest<HTMLAnchorElement>("a[href]")
      if (!link || link.closest('[data-sound="off"]')) return

      const href = link.getAttribute("href")
      if (!href || href.startsWith("#")) return

      click({ volume: 0.18, playbackRate: 1.3 })
    }

    document.addEventListener("click", handleClick, { capture: true })
    return () => document.removeEventListener("click", handleClick, true)
  }, [click, shouldReduceMotion, soundEnabled])

  return null
}
