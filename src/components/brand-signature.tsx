"use client"

import { useRef, useState } from "react"
import { motion, useInView, useReducedMotion } from "motion/react"

import { penScratchSound } from "@/lib/soundcn/pen-scratch"
import { cn } from "@/lib/utils"
import { useSound } from "@/hooks/soundcn/use-sound"

/**
 * Handwritten "SpaceDo" that inks itself in when it scrolls into view. Click it
 * to sign again, with the pen scratch that the original template shipped.
 */
export function BrandSignature({ className }: { className?: string }) {
  const ref = useRef<HTMLButtonElement>(null)
  const inView = useInView(ref, { once: true, margin: "-15% 0px" })
  const shouldReduceMotion = useReducedMotion()
  const [play] = useSound(penScratchSound, { volume: 0.35 })
  const [run, setRun] = useState(0)

  const handleSignAgain = () => {
    setRun((value) => value + 1)
    play()
  }

  const revealed = shouldReduceMotion || inView

  return (
    <button
      ref={ref}
      type="button"
      onClick={handleSignAgain}
      aria-label="Sign again"
      className={cn(
        "block w-fit cursor-pointer text-left select-none",
        className
      )}
    >
      <motion.span
        key={run}
        initial={{
          clipPath: shouldReduceMotion
            ? "inset(0 0% 0 0)"
            : "inset(0 100% 0 0)",
        }}
        animate={{
          clipPath: revealed ? "inset(0 0% 0 0)" : "inset(0 100% 0 0)",
        }}
        transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
        className="inline-block -rotate-3 font-handwritten text-3xl/none text-blue-900 dark:text-foreground"
      >
        SpaceDo
      </motion.span>
    </button>
  )
}
