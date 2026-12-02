"use client"

import {
  useCallback,
  useRef,
  useState,
  type PointerEvent as ReactPointerEvent,
} from "react"

type Position = { x: number; y: number }

type DragState = {
  height: number
  originX: number
  originY: number
  pointerId: number
  startX: number
  startY: number
  width: number
}

const DRAG_THRESHOLD = 4
const VIEWPORT_GAP = 8

function readPosition(storageKey: string): Position | null {
  if (typeof window === "undefined") return null

  try {
    const value: unknown = JSON.parse(
      window.localStorage.getItem(storageKey) ?? "null"
    )
    if (!value || typeof value !== "object") return null
    const { x, y } = value as Record<string, unknown>
    if (typeof x !== "number" || typeof y !== "number") return null
    return { x, y }
  } catch {
    return null
  }
}

function clampPosition(
  position: Position,
  rect: Pick<DOMRect, "width" | "height">
) {
  return {
    x: Math.round(
      Math.max(
        VIEWPORT_GAP,
        Math.min(position.x, window.innerWidth - rect.width - VIEWPORT_GAP)
      )
    ),
    y: Math.round(
      Math.max(
        VIEWPORT_GAP,
        Math.min(position.y, window.innerHeight - rect.height - VIEWPORT_GAP)
      )
    ),
  }
}

function writePosition(storageKey: string, position: Position | null) {
  try {
    if (position) {
      window.localStorage.setItem(storageKey, JSON.stringify(position))
    } else {
      window.localStorage.removeItem(storageKey)
    }
  } catch {
    // Position still works for the current page without storage.
  }
}

export function useFloatingPosition(storageKey: string, disabled = false) {
  const [position, setPosition] = useState<Position | null>(() =>
    readPosition(storageKey)
  )
  const dragRef = useRef<DragState | null>(null)
  const draggedRef = useRef(false)

  const endDrag = (event: ReactPointerEvent<HTMLElement>, cancel = false) => {
    const drag = dragRef.current
    if (!drag || drag.pointerId !== event.pointerId) return
    dragRef.current = null

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId)
    }

    if (!cancel && draggedRef.current) {
      setPosition((current) => {
        if (!current) return current
        const next = clampPosition(current, drag)
        writePosition(storageKey, next)
        return next
      })
    }
  }

  const initialize = useCallback(
    (element: HTMLElement | null) => {
      if (disabled || !element) return
      const rect = element.getBoundingClientRect()
      const next = clampPosition({ x: rect.left, y: rect.top }, rect)
      setPosition(next)
      writePosition(storageKey, next)
    },
    [disabled, storageKey]
  )

  return {
    onClickCapture: (event: React.MouseEvent<HTMLElement>) => {
      if (!draggedRef.current) return
      draggedRef.current = false
      event.preventDefault()
      event.stopPropagation()
    },
    handleProps: {
      onPointerCancel: (event: ReactPointerEvent<HTMLElement>) =>
        endDrag(event, true),
      onPointerDown: (event: ReactPointerEvent<HTMLElement>) => {
        if (disabled || event.button !== 0) return
        const rect = event.currentTarget.getBoundingClientRect()
        dragRef.current = {
          height: rect.height,
          originX: rect.left,
          originY: rect.top,
          pointerId: event.pointerId,
          startX: event.clientX,
          startY: event.clientY,
          width: rect.width,
        }
        draggedRef.current = false
        event.currentTarget.setPointerCapture(event.pointerId)
      },
      onPointerMove: (event: ReactPointerEvent<HTMLElement>) => {
        const drag = dragRef.current
        if (!drag || drag.pointerId !== event.pointerId) return

        const x = drag.originX + event.clientX - drag.startX
        const y = drag.originY + event.clientY - drag.startY
        if (
          !draggedRef.current &&
          Math.hypot(x - drag.originX, y - drag.originY) < DRAG_THRESHOLD
        ) {
          return
        }

        draggedRef.current = true
        event.preventDefault()
        setPosition(clampPosition({ x, y }, drag))
      },
      onPointerUp: (event: ReactPointerEvent<HTMLElement>) => endDrag(event),
    },
    initialize,
    position,
    reset: () => {
      setPosition(null)
      writePosition(storageKey, null)
    },
    style:
      disabled || !position
        ? undefined
        : {
            left: position.x,
            top: position.y,
            right: "auto",
            bottom: "auto",
          },
  }
}
