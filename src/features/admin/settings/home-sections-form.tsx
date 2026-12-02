"use client"

import { useRef, useState, useTransition } from "react"
import { useTranslations } from "next-intl"

import { Switch } from "@/components/ui/switch"
import { toast } from "@/components/ui/toast"
import {
  resolveHomeSectionLayout,
  type HomeSectionPreference,
  type HomeSectionsSettings,
} from "@/features/portfolio/lib/home-sections"

import { FormSection } from "../components/form/form-layout"
import { SortableList } from "../components/form/sortable-list"
import { saveHomeSectionsAction } from "./actions"

export function HomeSectionsForm({
  initial,
}: {
  initial: HomeSectionsSettings
}) {
  const t = useTranslations("admin")
  const [items, setItems] = useState(() =>
    resolveHomeSectionLayout(initial, true)
  )
  const latest = useRef(items)
  const [isPending, startTransition] = useTransition()

  const persist = (next: HomeSectionPreference[]) => {
    startTransition(async () => {
      const result = await saveHomeSectionsAction({
        ...Object.fromEntries(
          next.map((section) => [section.id, section.visible])
        ),
        order: next.map((section) => section.id),
      })
      if (result.ok) {
        toast.add({ type: "success", title: t("settings.saved") })
      } else {
        toast.add({ type: "error", title: t("common.checkFields") })
      }
    })
  }

  const update = (next: HomeSectionPreference[]) => {
    latest.current = next
    setItems(next)
  }

  const toggle = (id: HomeSectionPreference["id"], visible: boolean) => {
    const next = items.map((section) =>
      section.id === id ? { ...section, visible } : section
    )
    update(next)
    persist(next)
  }

  return (
    <FormSection
      title={t("settings.sections")}
      description={t("settings.sectionsHint")}
    >
      <SortableList
        items={items}
        getId={(section) => section.id}
        dragLabel={t("common.dragToReorder")}
        onReorder={update}
        onCommit={() => persist(latest.current)}
        renderItem={(section) => (
          <div className="flex min-h-12 items-center justify-between gap-4 px-4 py-3">
            <label
              htmlFor={`section-${section.id}`}
              className="text-sm font-medium"
            >
              {t(`settings.homeSections.${section.id}`)}
            </label>
            <Switch
              id={`section-${section.id}`}
              checked={section.visible}
              disabled={isPending}
              onCheckedChange={(checked) => toggle(section.id, checked)}
            />
          </div>
        )}
      />
    </FormSection>
  )
}
