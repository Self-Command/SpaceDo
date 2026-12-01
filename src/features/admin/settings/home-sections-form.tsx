"use client"

import { useState, useTransition } from "react"
import { useTranslations } from "next-intl"

import { Field, FieldContent, FieldLabel } from "@/components/ui/field"
import { Switch } from "@/components/ui/switch"
import { toast } from "@/components/ui/toast"
import { HOME_SECTIONS } from "@/features/portfolio/lib/home-sections"

import { FormSection } from "../components/form/form-layout"
import { saveHomeSectionsAction } from "./actions"

export function HomeSectionsForm({
  initial,
}: {
  initial: Record<string, boolean>
}) {
  const t = useTranslations("admin")
  const [values, setValues] = useState(initial)
  const [isPending, startTransition] = useTransition()

  const toggle = (id: string, visible: boolean) => {
    const next = { ...values, [id]: visible }
    setValues(next)
    startTransition(async () => {
      const result = await saveHomeSectionsAction(next)
      if (result.ok) {
        toast.add({ type: "success", title: t("settings.saved") })
      } else {
        setValues(values)
        toast.add({ type: "error", title: t("common.checkFields") })
      }
    })
  }

  return (
    <FormSection
      title={t("settings.sections")}
      description={t("settings.sectionsHint")}
    >
      <div className="flex flex-col overflow-hidden rounded-xl border border-line">
        {HOME_SECTIONS.map((section) => (
          <Field
            key={section.id}
            orientation="horizontal"
            className="border-b border-line px-4 py-3 last:border-b-0"
          >
            <FieldContent>
              <FieldLabel htmlFor={`section-${section.id}`}>
                {t(`settings.homeSections.${section.id}`)}
              </FieldLabel>
            </FieldContent>
            <Switch
              id={`section-${section.id}`}
              checked={values[section.id] !== false}
              disabled={isPending}
              onCheckedChange={(checked) => toggle(section.id, checked)}
            />
          </Field>
        ))}
      </div>
    </FormSection>
  )
}
