"use client"

import { useTranslations } from "next-intl"

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

export function PeriodFields({
  start,
  end,
  onStartChange,
  onEndChange,
  startError,
  endError,
}: {
  start: string
  end: string | null
  onStartChange: (value: string) => void
  onEndChange: (value: string | null) => void
  startError?: string
  endError?: string
}) {
  const t = useTranslations("admin")

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field data-invalid={Boolean(startError) || undefined}>
        <FieldLabel htmlFor="period-start">{t("common.startMonth")}</FieldLabel>
        <Input
          id="period-start"
          type="month"
          value={start}
          onChange={(event) => onStartChange(event.target.value)}
        />
        {startError && <p className="text-sm text-destructive">{startError}</p>}
      </Field>
      <Field data-invalid={Boolean(endError) || undefined}>
        <FieldLabel htmlFor="period-end">{t("common.endMonth")}</FieldLabel>
        <Input
          id="period-end"
          type="month"
          value={end ?? ""}
          onChange={(event) => onEndChange(event.target.value || null)}
        />
        <FieldDescription>{t("common.emptyMeansPresent")}</FieldDescription>
        {endError && <p className="text-sm text-destructive">{endError}</p>}
      </Field>
    </div>
  )
}
