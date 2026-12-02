"use client"

import * as React from "react"
import { CopilotPlugin } from "@platejs/ai/react"
import {
  Check,
  ChevronsUpDown,
  Eye,
  EyeOff,
  RefreshCw,
  Settings,
  Wand2Icon,
} from "lucide-react"
import { useEditorRef } from "platejs/react"

import { cn } from "@/lib/utils"
import { Button } from "@/registry/plate-ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/registry/plate-ui/command"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/plate-ui/dialog"
import { Input } from "@/registry/plate-ui/input"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/registry/plate-ui/popover"

import {
  DEFAULT_AI_ENDPOINT,
  loadAIProviderConfig,
  normalizeAIEndpoint,
  saveAIProviderConfig,
} from "./ai-provider"
import { aiChatPlugin } from "./plugins/ai-kit"

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "无法获取模型列表。"
}

export function SettingsDialog() {
  const editor = useEditorRef()
  const [open, setOpen] = React.useState(false)
  const [endpoint, setEndpoint] = React.useState(DEFAULT_AI_ENDPOINT)
  const [apiKey, setApiKey] = React.useState("")
  const [model, setModel] = React.useState("")
  const [models, setModels] = React.useState<string[]>([])
  const [showKey, setShowKey] = React.useState(false)
  const [openModel, setOpenModel] = React.useState(false)
  const [loadingModels, setLoadingModels] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  React.useEffect(() => {
    const config = loadAIProviderConfig()
    setEndpoint(config.endpoint)
    setApiKey(config.apiKey)
    setModel(config.model)
  }, [])

  const fetchModels = React.useCallback(async () => {
    const normalizedEndpoint = normalizeAIEndpoint(endpoint)
    if (!normalizedEndpoint || !apiKey.trim()) return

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
        throw new Error(payload.error || "无法获取模型列表。")
      }

      const nextModels = payload.models ?? []
      if (nextModels.length === 0) {
        throw new Error("接口没有返回可用模型。")
      }

      setModels(nextModels)
      setModel((current) =>
        current && nextModels.includes(current) ? current : nextModels[0]
      )
    } catch (fetchError) {
      setModels([])
      setError(getErrorMessage(fetchError))
    } finally {
      setLoadingModels(false)
    }
  }, [apiKey, endpoint])

  React.useEffect(() => {
    if (!open || !endpoint.trim() || !apiKey.trim()) return

    const timer = window.setTimeout(() => {
      void fetchModels()
    }, 700)

    return () => window.clearTimeout(timer)
  }, [open, endpoint, apiKey, fetchModels])

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()

    const normalizedEndpoint = normalizeAIEndpoint(endpoint)
    if (!normalizedEndpoint || !apiKey.trim() || !model) {
      setError("请填写 Endpoint、API Key 并选择模型。")
      return
    }

    const config = {
      endpoint: normalizedEndpoint,
      apiKey: apiKey.trim(),
      model,
    }
    saveAIProviderConfig(config)

    const body = {
      endpoint: config.endpoint,
      apiKey: config.apiKey,
      model: config.model,
    }
    const chatOptions = editor.getOptions(aiChatPlugin).chatOptions ?? {}
    editor.setOption(aiChatPlugin, "chatOptions", {
      ...chatOptions,
      body: { ...chatOptions.body, ...body },
    })

    const completeOptions =
      editor.getOptions(CopilotPlugin).completeOptions ?? {}
    editor.setOption(CopilotPlugin, "completeOptions", {
      ...completeOptions,
      body: { ...completeOptions.body, ...body },
    })

    setError(null)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button
          size="icon"
          variant="default"
          className={cn(
            "group fixed right-4 bottom-4 z-50 size-10 overflow-hidden",
            "rounded-full shadow-md hover:shadow-lg"
          )}
          aria-label="AI 设置"
        >
          <Settings className="size-4" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="text-xl">AI 设置</DialogTitle>
          <DialogDescription>
            配置 OpenAI-compatible 接口，保存后会自动读取模型列表。
          </DialogDescription>
        </DialogHeader>

        <form className="space-y-6" onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="size-8 rounded-full bg-purple-100 p-2 dark:bg-purple-900">
                <Wand2Icon className="size-4 text-purple-600 dark:text-purple-400" />
              </div>
              <div>
                <h4 className="font-semibold">AI Provider</h4>
                <p className="text-xs text-muted-foreground">
                  支持 OpenRouter、OpenAI 及兼容 `/models` 与
                  `/chat/completions` 的接口。
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="ai-endpoint">
                API Endpoint / Base URL
              </label>
              <Input
                id="ai-endpoint"
                value={endpoint}
                onChange={(event) => setEndpoint(event.target.value)}
                placeholder="https://openrouter.ai/api/v1"
                spellCheck={false}
                autoComplete="off"
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium" htmlFor="ai-api-key">
                API Key
              </label>
              <div className="relative">
                <Input
                  id="ai-api-key"
                  className="pr-10"
                  value={apiKey}
                  onChange={(event) => setApiKey(event.target.value)}
                  type={showKey ? "text" : "password"}
                  placeholder="sk-..."
                  spellCheck={false}
                  autoComplete="off"
                  data-1p-ignore
                />
                <Button
                  size="icon"
                  variant="ghost"
                  className="absolute top-0 right-0 h-full"
                  onClick={() => setShowKey((value) => !value)}
                  type="button"
                  aria-label={showKey ? "隐藏 API Key" : "显示 API Key"}
                >
                  {showKey ? (
                    <EyeOff className="size-4" />
                  ) : (
                    <Eye className="size-4" />
                  )}
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label className="text-sm font-medium">模型</label>
                <Button
                  size="sm"
                  variant="ghost"
                  type="button"
                  disabled={loadingModels || !endpoint.trim() || !apiKey.trim()}
                  onClick={() => void fetchModels()}
                >
                  <RefreshCw
                    className={cn("size-3.5", loadingModels && "animate-spin")}
                  />
                  {loadingModels ? "加载中…" : "刷新模型"}
                </Button>
              </div>

              <Popover open={openModel} onOpenChange={setOpenModel}>
                <PopoverTrigger asChild>
                  <Button
                    size="lg"
                    variant="outline"
                    className="w-full justify-between"
                    disabled={models.length === 0}
                    role="combobox"
                  >
                    <code className="truncate">
                      {model || (models.length ? "选择模型" : "请先加载模型")}
                    </code>
                    <ChevronsUpDown className="ml-2 size-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-full p-0">
                  <Command>
                    <CommandInput placeholder="搜索模型…" />
                    <CommandEmpty>没有可用模型。</CommandEmpty>
                    <CommandList>
                      <CommandGroup>
                        {models.map((item) => (
                          <CommandItem
                            key={item}
                            value={item}
                            onSelect={() => {
                              setModel(item)
                              setOpenModel(false)
                            }}
                          >
                            <Check
                              className={cn(
                                "mr-2 size-4",
                                model === item ? "opacity-100" : "opacity-0"
                              )}
                            />
                            <code className="truncate">{item}</code>
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </CommandList>
                  </Command>
                </PopoverContent>
              </Popover>

              {error && (
                <p className="text-sm text-destructive" role="alert">
                  {error}
                </p>
              )}
            </div>
          </div>

          <Button
            size="lg"
            className="w-full"
            type="submit"
            disabled={loadingModels}
          >
            保存设置
          </Button>
        </form>

        <p className="text-xs text-muted-foreground">
          配置保存在当前浏览器，仅用于当前管理员会话的 AI 请求。API Key
          不会写入源码或公开页面。
        </p>
      </DialogContent>
    </Dialog>
  )
}
