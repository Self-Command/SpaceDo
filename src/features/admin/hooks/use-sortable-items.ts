"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { useTranslations } from "next-intl"

import { toast } from "@/components/ui/toast"

export function useSortableItems<T extends { id: string }>(
  items: T[],
  saveOrder: (ids: string[]) => Promise<{ ok: boolean }>
) {
  const t = useTranslations("admin")
  const [ordered, setOrdered] = useState(items)
  const [source, setSource] = useState(items)
  const latest = useRef(items)

  if (items !== source) {
    setSource(items)
    setOrdered(items)
  }

  useEffect(() => {
    latest.current = items
  }, [items])

  const onReorder = useCallback((next: T[]) => {
    latest.current = next
    setOrdered(next)
  }, [])

  const onCommit = useCallback(async () => {
    const result = await saveOrder(latest.current.map((item) => item.id))
    if (!result.ok) {
      toast.add({ type: "error", title: t("common.orderSaveFailed") })
    }
  }, [saveOrder, t])

  return { ordered, onReorder, onCommit }
}
