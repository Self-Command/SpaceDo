"use client"

import { useTransition } from "react"
import { useTranslations } from "next-intl"
import type { FieldValues, UseFormReturn } from "react-hook-form"

import { toast } from "@/components/ui/toast"

import type { ActionResult } from "../lib/actions"

type AnyActionResult = ActionResult | ActionResult<unknown>

export function useActionSubmit<T extends FieldValues>(
  form: UseFormReturn<T>,
  action: (values: T) => Promise<AnyActionResult>,
  options?: {
    successMessage?: string
    onSuccess?: (result: AnyActionResult, values: T) => void
  }
) {
  const t = useTranslations("admin")
  const [isPending, startTransition] = useTransition()

  const onSubmit = form.handleSubmit((values) => {
    startTransition(async () => {
      const result = await action(values)

      if (result.ok) {
        toast.add({
          type: "success",
          title: options?.successMessage ?? t("common.saved"),
        })
        options?.onSuccess?.(result, values)
      } else {
        toast.add({
          type: "error",
          title: t("common.checkFields"),
        })
      }
    })
  })

  return { onSubmit, isPending }
}
