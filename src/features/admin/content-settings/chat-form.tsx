"use client"

import { useCallback, useEffect, useMemo, useState, useTransition } from "react"
import { Loader2Icon, RefreshCwIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import { Field, FieldContent, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { pickBestModelMatch } from "@/features/chat/lib/model-match"
import type { ChatSettings } from "@/features/content/content-config"

import { FormSection } from "../components/form/form-layout"
import { saveChatSettingsAction } from "./actions"

type ModelsPayload = {
  count?: number
  error?: string
  models?: string[]
}

export function ChatSettingsForm({
  hasApiKey,
  initial,
}: {
  hasApiKey: boolean
  initial: ChatSettings
}) {
  const t = useTranslations("admin")
  const [values, setValues] = useState(initial)
  const [models, setModels] = useState<string[]>(
    initial.model ? [initial.model] : []
  )
  const [modelQuery, setModelQuery] = useState("")
  const [modelError, setModelError] = useState<string | null>(null)
  const [loadedCount, setLoadedCount] = useState<number | null>(null)
  const [isLoadingModels, startLoadingModels] = useTransition()
  const [isPending, startTransition] = useTransition()

  const update = <K extends keyof ChatSettings>(
    key: K,
    value: ChatSettings[K]
  ) => setValues((current) => ({ ...current, [key]: value }))

  const fetchModels = useCallback(
    (refresh = false) => {
      startLoadingModels(async () => {
        setModelError(null)

        try {
          const response = await fetch("/api/console/chat/models", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              endpoint: values.endpoint,
              ...(values.apiKey ? { apiKey: values.apiKey } : {}),
              refresh,
            }),
          })
          const payload = (await response.json()) as ModelsPayload

          if (!response.ok) {
            throw new Error(payload.error || "Could not load models.")
          }

          const nextModels = payload.models ?? []
          setModels(nextModels)
          setLoadedCount(payload.count ?? nextModels.length)
          setValues((current) => {
            const matched =
              pickBestModelMatch(current.model, nextModels) ??
              nextModels[0] ??
              current.model

            return matched === current.model
              ? current
              : { ...current, model: matched }
          })
        } catch (error) {
          setModels([])
          setLoadedCount(null)
          setModelError(
            error instanceof Error ? error.message : "Could not load models."
          )
        }
      })
    },
    [values.apiKey, values.endpoint]
  )

  useEffect(() => {
    const timer = window.setTimeout(() => fetchModels(false), 650)
    return () => window.clearTimeout(timer)
  }, [fetchModels])

  const modelOptions = useMemo(() => {
    const all =
      values.model && !models.includes(values.model)
        ? [values.model, ...models]
        : models
    const query = modelQuery.trim().toLowerCase()

    return query
      ? all.filter((model) => model.toLowerCase().includes(query))
      : all
  }, [modelQuery, models, values.model])

  const save = () => {
    if (!values.model.trim()) {
      toast.add({ type: "error", title: t("chatSettings.modelRequired") })
      return
    }

    startTransition(async () => {
      const result = await saveChatSettingsAction(values)
      toast.add({
        type: result.ok ? "success" : "error",
        title: result.ok ? t("common.saved") : result.error,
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
            placeholder={
              hasApiKey
                ? t("chatSettings.apiKeyConfigured")
                : t("chatSettings.apiKeyPlaceholder")
            }
            autoComplete="off"
            data-1p-ignore
          />
        </Field>
        <Field>
          <div className="flex items-center justify-between gap-3">
            <FieldLabel>{t("chatSettings.model")}</FieldLabel>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={isLoadingModels || !values.endpoint.trim()}
              onClick={() => fetchModels(true)}
            >
              {isLoadingModels ? (
                <Loader2Icon className="animate-spin" />
              ) : (
                <RefreshCwIcon />
              )}
              {t("chatSettings.refreshModels")}
            </Button>
          </div>
          <Input
            value={modelQuery}
            onChange={(event) => setModelQuery(event.target.value)}
            placeholder={t("chatSettings.modelSearch")}
            disabled={models.length === 0}
          />
          <Select
            value={values.model || undefined}
            onValueChange={(model) => {
              if (model != null) update("model", model)
            }}
            disabled={isLoadingModels || modelOptions.length === 0}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder={t("chatSettings.selectModel")} />
            </SelectTrigger>
            <SelectContent className="max-h-72">
              {modelOptions.map((model) => (
                <SelectItem key={model} value={model}>
                  {model}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <p className="text-xs text-muted-foreground">
            {t("chatSettings.modelHint")}
          </p>
          {isLoadingModels && (
            <p className="text-xs text-muted-foreground">
              {t("chatSettings.modelLoading")}
            </p>
          )}
          {!isLoadingModels && loadedCount !== null && (
            <p className="text-xs text-muted-foreground">
              {t("chatSettings.modelLoaded", { count: loadedCount })}
            </p>
          )}
          {modelError && (
            <p className="text-sm text-destructive" role="alert">
              {t("chatSettings.modelLoadFailed", { error: modelError })}
            </p>
          )}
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

      <Button
        type="button"
        onClick={save}
        disabled={isPending || isLoadingModels}
      >
        {t("common.saveChanges")}
      </Button>
    </div>
  )
}
