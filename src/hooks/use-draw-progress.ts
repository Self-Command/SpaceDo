"use client"

import { useEffect, useState } from "react"
import { useReducedMotion } from "motion/react"

/**
 * Drives a one-shot left to right reveal. It starts when the element scrolls
 * into view, runs once with requestAnimationFrame, and stops at 1 — there is no
 * CSS animation to restart, so it cannot loop. Bump `run` to replay.
 */
export function useDrawProgress(
  ref: React.RefObject<Element | null>,
  { duration = 1400, run = 0 }: { duration?: number; run?: number } = {}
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

    const tick = (now: number) => {
      const next = Math.min(1, (now - startedAt) / duration)
      setProgress(next)
      if (next < 1) frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [inView, shouldReduceMotion, duration, run])

  return {
    progress: shouldReduceMotion ? 1 : progress,
    inView,
    shouldReduceMotion,
  }
}
