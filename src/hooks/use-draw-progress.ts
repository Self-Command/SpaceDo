"use client"

import { useEffect, useState } from "react"
import { useReducedMotion } from "motion/react"

/**
 * Drives a left to right reveal with requestAnimationFrame.
 *
 * - `loop: false` draws once, when the element first scrolls into view, and
 *   stops at 1.
 * - `loop: true` draws, holds, then starts over from 0 forever.
 *
 * Bump `run` to restart either mode. Reduced motion skips the animation.
 */
export function useDrawProgress(
  ref: React.RefObject<Element | null>,
  {
    duration = 1400,
    hold = 700,
    loop = false,
    run = 0,
  }: { duration?: number; hold?: number; loop?: boolean; run?: number } = {}
) {
  const shouldReduceMotion = useReducedMotion()
  const [inView, setInView] = useState(false)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (inView) return

    const element = ref.current
    if (!element) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true)
          observer.disconnect()
        }
      },
      { threshold: 0.4 }
    )

    observer.observe(element)
    return () => observer.disconnect()
  }, [ref, inView])

  useEffect(() => {
    if (!inView || shouldReduceMotion) return

    let frame = 0
    const startedAt = performance.now()
    const cycle = duration + hold

    const tick = (now: number) => {
      const elapsed = now - startedAt

      if (loop) {
        setProgress(Math.min(1, (elapsed % cycle) / duration))
        frame = requestAnimationFrame(tick)
        return
      }

      const next = Math.min(1, elapsed / duration)
      setProgress(next)
      if (next < 1) frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [inView, shouldReduceMotion, duration, hold, loop, run])

  return {
    progress: shouldReduceMotion ? 1 : progress,
    inView,
    shouldReduceMotion,
  }
}
