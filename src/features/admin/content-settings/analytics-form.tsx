"use client"

import { useState, useTransition } from "react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import { Field, FieldContent, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { toast } from "@/components/ui/toast"
import type { AnalyticsSettings } from "@/features/content/content-config"

import { FormSection } from "../components/form/form-layout"
import { saveAnalyticsSettingsAction } from "./actions"

export function AnalyticsSettingsForm({
  initial,
}: {
  initial: AnalyticsSettings
}) {
  const t = useTranslations("admin")
  const [values, setValues] = useState(initial)
  const [isPending, startTransition] = useTransition()

  const update = <K extends keyof AnalyticsSettings>(
    key: K,
    value: AnalyticsSettings[K]
  ) => setValues((current) => ({ ...current, [key]: value }))

  const save = () => {
    startTransition(async () => {
      const result = await saveAnalyticsSettingsAction(values)
      toast.add({
        type: result.ok ? "success" : "error",
        title: result.ok ? t("common.saved") : t("common.checkFields"),
      })
    })
  }

  return (
    <div className="space-y-6">
      <FormSection
        title={t("analyticsSettings.title")}
        description={t("analyticsSettings.description")}
      >
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel>{t("analyticsSettings.enabled")}</FieldLabel>
          </FieldContent>
          <Switch
            checked={values.enabled}
            onCheckedChange={(checked) => update("enabled", checked)}
          />
        </Field>
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel>{t("analyticsSettings.insightsEnabled")}</FieldLabel>
          </FieldContent>
          <Switch
            checked={values.insightsEnabled}
            onCheckedChange={(checked) => update("insightsEnabled", checked)}
          />
        </Field>
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel>{t("analyticsSettings.showTopPages")}</FieldLabel>
          </FieldContent>
          <Switch
            checked={values.showTopPages}
            onCheckedChange={(checked) => update("showTopPages", checked)}
          />
        </Field>
        <Field>
          <FieldLabel>{t("analyticsSettings.openpanelProjectId")}</FieldLabel>
          <Input
            value={values.openpanelProjectId}
            onChange={(event) =>
              update("openpanelProjectId", event.target.value)
            }
          />
        </Field>
        <Field>
          <FieldLabel>{t("analyticsSettings.openpanelClientId")}</FieldLabel>
          <Input
            value={values.openpanelClientId}
            onChange={(event) =>
              update("openpanelClientId", event.target.value)
            }
          />
        </Field>
        <Field>
          <FieldLabel>
            {t("analyticsSettings.openpanelClientSecret")}
          </FieldLabel>
          <Input
            type="password"
            value={values.openpanelClientSecret}
            onChange={(event) =>
              update("openpanelClientSecret", event.target.value)
            }
          />
        </Field>
      </FormSection>

      <FormSection
        title={t("analyticsSettings.wakatime")}
        description={t("analyticsSettings.wakatimeHint")}
      >
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel>{t("analyticsSettings.wakatimeEnabled")}</FieldLabel>
          </FieldContent>
          <Switch
            checked={values.wakatimeEnabled}
            onCheckedChange={(checked) => update("wakatimeEnabled", checked)}
          />
        </Field>
        <Field>
          <FieldLabel>{t("analyticsSettings.wakatimeApiKey")}</FieldLabel>
          <Input
            type="password"
            value={values.wakatimeApiKey}
            onChange={(event) => update("wakatimeApiKey", event.target.value)}
          />
        </Field>
      </FormSection>

      <Button type="button" onClick={save} disabled={isPending}>
        {t("common.saveChanges")}
      </Button>
    </div>
  )
}
