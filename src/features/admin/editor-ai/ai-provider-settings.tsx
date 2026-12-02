"use client"

import * as React from "react"
import { Eye, EyeOff, Loader2, RefreshCw, Settings } from "lucide-react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  DEFAULT_AI_ENDPOINT,
  normalizeAIEndpoint,
  type AIProviderConfig,
} from "@/registry/components/editor/ai-provider"

import { useAIProviderSettings } from "./ai-provider-context"

export function AIProviderSettingsDialog() {
  const t = useTranslations("admin")
  const { config, saveConfig } = useAIProviderSettings()
  const [open, setOpen] = React.useState(false)
  const [endpoint, setEndpoint] = React.useState(config.endpoint)
  const [apiKey, setApiKey] = React.useState(config.apiKey)
  const [model, setModel] = React.useState(config.model)
  const [models, setModels] = React.useState<string[]>([])
  const [showKey, setShowKey] = React.useState(false)
  const [loadingModels, setLoadingModels] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const fetchModels = React.useCallback(async () => {
    const normalizedEndpoint = normalizeAIEndpoint(endpoint)
    if (!normalizedEndpoint) return

    setLoadingModels(true)
    setError(null)

    try {
      const response = await fetch("/api/ai/models", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          endpoint: normalizedEndpoint,
          apiKey: apiKey.trim(),
        }),
      })
      const payload = (await response.json()) as {
        error?: string
        models?: string[]
      }

      if (!response.ok) {
        throw new Error(payload.error || t("editorAi.modelFetchFailed"))
      }

      const nextModels = payload.models ?? []
      if (nextModels.length === 0) {
        throw new Error(t("editorAi.noModels"))
      }

      setModels(nextModels)
      setModel((current) =>
        current && nextModels.includes(current) ? current : nextModels[0]
      )
    } catch (fetchError) {
      setModels([])
      setError(
        fetchError instanceof Error
          ? fetchError.message
          : t("editorAi.modelFetchFailed")
      )
    } finally {
      setLoadingModels(false)
    }
  }, [apiKey, endpoint, t])

  React.useEffect(() => {
    if (!open || !endpoint.trim()) return

    const timer = window.setTimeout(() => {
      void fetchModels()
    }, 700)

    return () => window.clearTimeout(timer)
  }, [apiKey, endpoint, fetchModels, open])

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()

    const normalizedEndpoint = normalizeAIEndpoint(
      endpoint || DEFAULT_AI_ENDPOINT
    )
    if (!normalizedEndpoint || !model.trim()) {
      setError(t("editorAi.required"))
      return
    }

    const next: AIProviderConfig = {
      endpoint: normalizedEndpoint,
      apiKey: apiKey.trim(),
      model: model.trim(),
    }

    saveConfig(next)
    setError(null)
    setOpen(false)
  }

  return (
    <>
      <Button
        type="button"
        size="icon"
        variant="outline"
        aria-label={t("editorAi.settings")}
        className="fixed right-4 bottom-4 z-40 size-11 rounded-full shadow-lg"
        onClick={() => {
          setEndpoint(config.endpoint)
          setApiKey(config.apiKey)
          setModel(config.model)
          setError(null)
          setOpen(true)
        }}
      >
        <Settings className="size-4" />
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>{t("editorAi.settings")}</DialogTitle>
            <DialogDescription>
              {t("editorAi.settingsDescription")}
            </DialogDescription>
          </DialogHeader>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <Label htmlFor="ai-provider-endpoint">
                {t("editorAi.endpoint")}
              </Label>
              <Input
                id="ai-provider-endpoint"
                value={endpoint}
                onChange={(event) => setEndpoint(event.target.value)}
                placeholder="https://openrouter.ai/api/v1"
                autoComplete="off"
                spellCheck={false}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="ai-provider-key">{t("editorAi.apiKey")}</Label>
              <div className="relative">
                <Input
                  id="ai-provider-key"
                  value={apiKey}
                  onChange={(event) => setApiKey(event.target.value)}
                  type={showKey ? "text" : "password"}
                  placeholder={t("editorAi.keyPlaceholder")}
                  autoComplete="off"
                  spellCheck={false}
                  className="pr-10"
                />
                <Button
                  type="button"
                  size="icon-sm"
                  variant="ghost"
                  className="absolute top-0 right-0 h-full"
                  aria-label={
                    showKey ? t("editorAi.hideKey") : t("editorAi.showKey")
                  }
                  onClick={() => setShowKey((value) => !value)}
                >
                  {showKey ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground">
                {t("editorAi.keyHint")}
              </p>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label htmlFor="ai-provider-model">{t("editorAi.model")}</Label>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  disabled={loadingModels || !endpoint.trim()}
                  onClick={() => void fetchModels()}
                >
                  {loadingModels ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <RefreshCw className="size-3.5" />
                  )}
                  {loadingModels
                    ? t("editorAi.loadingModels")
                    : t("editorAi.refreshModels")}
                </Button>
              </div>
              <Input
                id="ai-provider-model"
                list="ai-provider-model-list"
                value={model}
                onChange={(event) => setModel(event.target.value)}
                placeholder={t("editorAi.modelPlaceholder")}
                autoComplete="off"
                spellCheck={false}
              />
              <datalist id="ai-provider-model-list">
                {models.map((item) => (
                  <option key={item} value={item} />
                ))}
              </datalist>
            </div>

            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
              >
                {t("common.cancel")}
              </Button>
              <Button type="submit">{t("common.save")}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  )
}
