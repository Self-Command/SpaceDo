"use client"

import { useState, useTransition } from "react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import { Field, FieldContent, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import type { ChatSettings } from "@/features/content/content-config"

import { FormSection } from "../components/form/form-layout"
import { saveChatSettingsAction } from "./actions"

export function ChatSettingsForm({ initial }: { initial: ChatSettings }) {
  const t = useTranslations("admin")
  const [values, setValues] = useState(initial)
  const [isPending, startTransition] = useTransition()

  const update = <K extends keyof ChatSettings>(
    key: K,
    value: ChatSettings[K]
  ) => setValues((current) => ({ ...current, [key]: value }))

  const save = () => {
    startTransition(async () => {
      const result = await saveChatSettingsAction(values)
      toast.add({
        type: result.ok ? "success" : "error",
        title: result.ok ? t("common.saved") : t("common.checkFields"),
      })
    })
  }

  const numberField = (
    key:
      | "maxTurnsPerSession"
      | "maxMessageLength"
      | "maxHistoryMessages"
      | "maxOutputTokens"
      | "maxSteps"
      | "rateLimitRequests"
      | "rateLimitWindowMs",
    labelKey: Parameters<typeof t>[0]
  ) => (
    <Field key={key}>
      <FieldLabel>{t(labelKey)}</FieldLabel>
      <Input
        type="number"
        value={values[key]}
        onChange={(event) => update(key, Number(event.target.value))}
      />
    </Field>
  )

  return (
    <div className="space-y-6">
      <FormSection
        title={t("chatSettings.title")}
        description={t("chatSettings.description")}
      >
        <Field orientation="horizontal">
          <FieldContent>
            <FieldLabel>{t("chatSettings.enabled")}</FieldLabel>
          </FieldContent>
          <Switch
            checked={values.enabled}
            onCheckedChange={(checked) => update("enabled", checked)}
          />
        </Field>
        <Field>
          <FieldLabel>{t("chatSettings.endpoint")}</FieldLabel>
          <Input
            value={values.endpoint}
            onChange={(event) => update("endpoint", event.target.value)}
            placeholder="https://openrouter.ai/api/v1"
          />
        </Field>
        <Field>
          <FieldLabel>{t("chatSettings.apiKey")}</FieldLabel>
          <Input
            type="password"
            value={values.apiKey}
            onChange={(event) => update("apiKey", event.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel>{t("chatSettings.model")}</FieldLabel>
          <Input
            value={values.model}
            onChange={(event) => update("model", event.target.value)}
          />
        </Field>
        <Field>
          <FieldLabel>{t("chatSettings.systemPrompt")}</FieldLabel>
          <Textarea
            value={values.systemPrompt}
            onChange={(event) => update("systemPrompt", event.target.value)}
          />
        </Field>
      </FormSection>

      <FormSection
        title={t("chatSettings.limits")}
        description={t("chatSettings.limitsHint")}
      >
        {numberField("maxTurnsPerSession", "chatSettings.maxTurnsPerSession")}
        {numberField("maxMessageLength", "chatSettings.maxMessageLength")}
        {numberField("maxHistoryMessages", "chatSettings.maxHistoryMessages")}
        {numberField("maxOutputTokens", "chatSettings.maxOutputTokens")}
        {numberField("maxSteps", "chatSettings.maxSteps")}
        {numberField("rateLimitRequests", "chatSettings.rateLimitRequests")}
        {numberField("rateLimitWindowMs", "chatSettings.rateLimitWindowMs")}
      </FormSection>

      <Button type="button" onClick={save} disabled={isPending}>
        {t("common.saveChanges")}
      </Button>
    </div>
  )
}
