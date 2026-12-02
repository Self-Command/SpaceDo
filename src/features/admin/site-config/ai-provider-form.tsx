"use client"

import { useState, useTransition } from "react"
import { RefreshCwIcon, SaveIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"
import type { PublicAIProviderSettings } from "@/features/site-config/ai-provider"

import { FormSection } from "../components/form/form-layout"
import { saveAIProviderSettingsAction } from "./ai-provider-actions"

export function AIProviderForm({
  initial,
}: {
  initial: PublicAIProviderSettings
}) {
  const t = useTranslations("admin")
  const [endpoint, setEndpoint] = useState(initial.endpoint)
  const [apiKey, setApiKey] = useState("")
  const [model, setModel] = useState(initial.model)
  const [models, setModels] = useState<string[]>(
    initial.model ? [initial.model] : []
  )
  const [isLoading, startTransition] = useTransition()
  const [isSaving, startSaving] = useTransition()

  const loadModels = () => {
    startTransition(async () => {
      try {
        const response = await fetch("/api/ai/models", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            endpoint,
            ...(apiKey ? { apiKey } : {}),
          }),
        })
        const payload = (await response.json()) as {
          error?: string
          models?: string[]
        }
        if (!response.ok) {
          throw new Error(payload.error || "Failed to load models")
        }
        setModels(payload.models ?? [])
        setModel((current) =>
          current && payload.models?.includes(current)
            ? current
            : (payload.models?.[0] ?? "")
        )
        toast.add({
          type: "success",
          title: `Loaded ${payload.models?.length ?? 0} models`,
        })
      } catch (error) {
        toast.add({
          type: "error",
          title: error instanceof Error ? error.message : "Failed",
        })
      }
    })
  }

  const save = () => {
    startSaving(async () => {
      const result = await saveAIProviderSettingsAction({
        endpoint,
        model,
        ...(apiKey ? { apiKey } : {}),
      })
      if (result.ok) {
        setApiKey("")
        toast.add({ type: "success", title: t("common.saved") })
      } else {
        toast.add({ type: "error", title: result.error })
      }
    })
  }

  return (
    <FormSection
      title="AI Provider"
      description="Configure a server-side OpenAI-compatible provider. The API key is encrypted at rest."
    >
      <Field>
        <FieldLabel htmlFor="ai-provider-endpoint">API Endpoint</FieldLabel>
        <Input
          id="ai-provider-endpoint"
          value={endpoint}
          onChange={(event) => setEndpoint(event.target.value)}
          placeholder="https://openrouter.ai/api/v1"
        />
      </Field>

      <Field>
        <FieldLabel htmlFor="ai-provider-key">API Key</FieldLabel>
        <Input
          id="ai-provider-key"
          type="password"
          value={apiKey}
          onChange={(event) => setApiKey(event.target.value)}
          placeholder={
            initial.hasApiKey ? "已配置；留空保持现有 Key" : "输入 API Key"
          }
          autoComplete="off"
          data-1p-ignore
        />
        <FieldDescription>
          Key 只在保存时上传并以 AES-GCM 加密保存，不会回显。
        </FieldDescription>
      </Field>

      <Field>
        <FieldLabel htmlFor="ai-provider-model">Model</FieldLabel>
        <div className="flex gap-2">
          <select
            id="ai-provider-model"
            className="min-w-0 flex-1 rounded-lg border border-input bg-transparent px-3 py-2 text-sm"
            value={model}
            onChange={(event) => setModel(event.target.value)}
          >
            <option value="">选择模型</option>
            {models.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
          <Button
            type="button"
            variant="outline"
            disabled={isLoading || !endpoint}
            onClick={loadModels}
          >
            <RefreshCwIcon className={isLoading ? "animate-spin" : undefined} />
            获取模型
          </Button>
        </div>
      </Field>

      <div className="flex justify-end">
        <Button type="button" disabled={isSaving || !model} onClick={save}>
          <SaveIcon />
          {t("common.save")}
        </Button>
      </div>
    </FormSection>
  )
}
