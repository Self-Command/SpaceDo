"use client"

import { useMemo, useSyncExternalStore } from "react"
import { javascript } from "@codemirror/lang-javascript"
import CodeMirror from "@uiw/react-codemirror"
import { BracesIcon, EyeIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { useTheme } from "next-themes"

import { CUSTOM_REGISTRY_CODE_MAX_LENGTH } from "@/config/registry-code"
import { cn } from "@/lib/utils"
import { CustomComponentPreview } from "@/features/registry/components/custom-component-preview"

const subscribeToClient = () => () => {}

export function RegistryCodeEditor({
  className,
  value,
  onChange,
}: {
  className?: string
  value: string
  onChange: (value: string) => void
}) {
  const t = useTranslations("admin")
  const { resolvedTheme } = useTheme()
  const mounted = useSyncExternalStore(
    subscribeToClient,
    () => true,
    () => false
  )
  const extensions = useMemo(
    () => [javascript({ jsx: true, typescript: true })],
    []
  )

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <div className="grid gap-3 xl:grid-cols-2">
        <section className="overflow-hidden rounded-xl border border-line bg-background">
          <header className="flex items-center justify-between gap-3 border-b border-line px-3 py-2.5">
            <span className="flex items-center gap-2 text-sm font-medium">
              <BracesIcon className="size-4 text-muted-foreground" />
              {t("customRegistry.code")}
            </span>
            <span className="font-mono text-xs text-muted-foreground">
              {t("customRegistry.characters", {
                count: value.length.toLocaleString(),
              })}
            </span>
          </header>
          {mounted ? (
            <CodeMirror
              value={value}
              height="480px"
              theme={resolvedTheme === "dark" ? "dark" : "light"}
              extensions={extensions}
              onChange={(next) => {
                if (next.length <= CUSTOM_REGISTRY_CODE_MAX_LENGTH) {
                  onChange(next)
                }
              }}
              basicSetup={{
                bracketMatching: true,
                closeBrackets: true,
                foldGutter: true,
                highlightActiveLine: true,
                highlightSelectionMatches: true,
                indentOnInput: true,
                lineNumbers: true,
              }}
            />
          ) : (
            <div className="h-120 bg-muted/20" />
          )}
        </section>

        <section className="overflow-hidden rounded-xl border border-line bg-background">
          <header className="flex items-center gap-2 border-b border-line px-3 py-2.5 text-sm font-medium">
            <EyeIcon className="size-4 text-muted-foreground" />
            {t("customRegistry.preview")}
          </header>
          <CustomComponentPreview
            className="rounded-none border-0"
            code={value}
            height={480}
          />
        </section>
      </div>

      <p className="text-xs/5 text-muted-foreground">
        {t("customRegistry.codeHint")}
      </p>
    </div>
  )
}
