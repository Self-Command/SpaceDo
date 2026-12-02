"use client"

import { useState, useTransition } from "react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import { Field, FieldContent, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import type { ResumeSettings } from "@/features/content/content-config"

import { FormSection } from "../components/form/form-layout"
import { TagInput } from "../components/form/tag-input"
import { saveResumeSettingsAction } from "./actions"

export function ResumeSettingsForm({ initial }: { initial: ResumeSettings }) {
  const t = useTranslations("admin")
  const [values, setValues] = useState(initial)
  const [isPending, startTransition] = useTransition()

  const update = <K extends keyof ResumeSettings>(
    key: K,
    value: ResumeSettings[K]
  ) => setValues((current) => ({ ...current, [key]: value }))

  const save = () => {
    startTransition(async () => {
      const result = await saveResumeSettingsAction(values)
      toast.add({
        type: result.ok ? "success" : "error",
        title: result.ok ? t("common.saved") : t("common.checkFields"),
      })
    })
  }

  return (
    <div className="space-y-6">
      <FormSection
        title={t("resumeSettings.title")}
        description={t("resumeSettings.description")}
      >
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel>{t("resumeSettings.enabled")}</FieldLabel>
          </FieldContent>
          <Switch
            checked={values.enabled}
            onCheckedChange={(checked) => update("enabled", checked)}
          />
        </Field>

        <Field>
          <FieldLabel>{t("resumeSettings.headlineZh")}</FieldLabel>
          <Input
            value={values.headlineZh}
            onChange={(event) => update("headlineZh", event.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel>{t("resumeSettings.headlineEn")}</FieldLabel>
          <Input
            value={values.headlineEn}
            onChange={(event) => update("headlineEn", event.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel>{t("resumeSettings.summaryZh")}</FieldLabel>
          <Textarea
            value={values.summaryZh}
            onChange={(event) => update("summaryZh", event.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel>{t("resumeSettings.summaryEn")}</FieldLabel>
          <Textarea
            value={values.summaryEn}
            onChange={(event) => update("summaryEn", event.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel>{t("resumeSettings.skillsZh")}</FieldLabel>
          <TagInput
            value={values.skillsZh}
            onChange={(value) => update("skillsZh", value)}
          />
        </Field>
        <Field>
          <FieldLabel>{t("resumeSettings.skillsEn")}</FieldLabel>
          <TagInput
            value={values.skillsEn}
            onChange={(value) => update("skillsEn", value)}
          />
        </Field>
      </FormSection>

      <FormSection
        title={t("resumeSettings.sections")}
        description={t("resumeSettings.sectionsHint")}
      >
        {(
          [
            ["showExperience", "resumeSettings.showExperience"],
            ["showProjects", "resumeSettings.showProjects"],
            ["showEducation", "resumeSettings.showEducation"],
            ["showSkills", "resumeSettings.showSkills"],
            ["showContact", "resumeSettings.showContact"],
          ] as const
        ).map(([key, labelKey]) => (
          <Field key={key} orientation="horizontal">
            <FieldContent>
              <FieldLabel>{t(labelKey)}</FieldLabel>
            </FieldContent>
            <Switch
              checked={values[key]}
              onCheckedChange={(checked) => update(key, checked)}
            />
          </Field>
        ))}
      </FormSection>

      <Button type="button" onClick={save} disabled={isPending}>
        {t("common.saveChanges")}
      </Button>
    </div>
  )
}
