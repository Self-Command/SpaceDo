"use client"

import { useCallback, useState } from "react"
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react"

import {
  Dimension,
  DimensionExtensionLine,
  DimensionLine,
} from "@/components/dimension"

import { BRAND_NAME, WORDMARK_FONT_FAMILY } from "./brand-wordmark"

const VIEWBOX_WIDTH = 1410
const VIEWBOX_HEIGHT = 258

// Slightly narrower than the viewBox so the gradient sweep has room at both ends.
const TEXT_LENGTH = VIEWBOX_WIDTH - 33
const FONT_SIZE = 220

export function SiteFooterInteractiveLogotype() {
  const shouldReduceMotion = useReducedMotion()

  const gradientX1Raw = useMotionValue(0.5)
  const gradientX1 = useSpring(
    useTransform(gradientX1Raw, [0, 1], [0, VIEWBOX_WIDTH]),
    {
      stiffness: 150,
      damping: 25,
    }
  )

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduceMotion) return

    const containerRect = event.currentTarget.getBoundingClientRect()
    gradientX1Raw.set(
      (event.clientX - containerRect.left) / containerRect.width
    )
  }

  const handleMouseLeave = () => {
    if (shouldReduceMotion) return
    gradientX1Raw.set(0.5)
  }

  return (
    <>
      <div className="screen-line-top screen-line-bottom after:z-1 after:bg-foreground/15">
        <div
          className="overflow-hidden"
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
        >
          <div className="flex w-full items-center justify-center">
            <svg
              className="container size-full"
              viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden
            >
              <WordmarkText fill="currentColor" className="opacity-10" />
              <WordmarkText fill="url(#logotype-gradient)" />
              <defs>
                <motion.linearGradient
                  id="logotype-gradient"
                  x1={gradientX1}
                  y1="1"
                  x2={VIEWBOX_WIDTH / 2}
                  y2={VIEWBOX_HEIGHT - 1}
                  gradientUnits="userSpaceOnUse"
                >
                  <stop
                    offset="0.625"
                    stopColor="var(--foreground)"
                    stopOpacity="0"
                  />
                  <stop offset="1" stopColor="var(--foreground)" />
                </motion.linearGradient>
              </defs>
            </svg>
          </div>
        </div>

        <div
          className="pointer-events-none absolute bottom-0 left-1/2 hidden h-px w-[50%] max-w-full -translate-x-1/2 dark:block"
          style={{
            background:
              "linear-gradient(90deg, rgba(0, 0, 0, 0) 0%, rgba(255, 255, 255, 0) 0%, rgba(228, 228, 231, 0.3) 50%, rgba(0, 0, 0, 0) 100%)",
          }}
          aria-hidden
        />
      </div>

      <LogotypeWidthDimension />
    </>
  )
}

function WordmarkText({
  fill,
  className,
}: {
  fill: string
  className?: string
}) {
  return (
    <text
      className={className}
      x={VIEWBOX_WIDTH / 2}
      y={VIEWBOX_HEIGHT / 2}
      fill={fill}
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
  )
}

function LogotypeWidthDimension() {
  const [width, setWidth] = useState(VIEWBOX_WIDTH)

  const measureRef = useCallback((node: HTMLDivElement | null) => {
    if (!node) return

    const observer = new ResizeObserver(([entry]) => {
      setWidth(Math.round(entry.borderBoxSize[0].inlineSize))
    })
    observer.observe(node)

    return () => observer.disconnect()
  }, [])

  return (
    <Dimension ref={measureRef} className="relative container mx-auto h-8">
      <DimensionExtensionLine className="top-1 bottom-0 left-0" />
      <DimensionExtensionLine className="top-1 right-0 bottom-0" />

      <DimensionLine className="absolute inset-x-0 bottom-0">
        {width}
      </DimensionLine>
    </Dimension>
  )
}
