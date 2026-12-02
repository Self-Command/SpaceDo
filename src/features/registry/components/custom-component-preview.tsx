"use client"

import { useEffect, useState } from "react"
import { Loader2Icon, TriangleAlertIcon } from "lucide-react"
import { useTheme } from "next-themes"

import { cn } from "@/lib/utils"

let runtimePromise: Promise<string> | null = null

function loadRuntime() {
  runtimePromise ??= fetch("/registry-runtime.js", {
    cache: "force-cache",
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error("Registry preview runtime failed to load.")
      }
      return response.text()
    })
    .catch((error) => {
      runtimePromise = null
      throw error
    })

  return runtimePromise
}

function normalizeReactImports(source: string) {
  return source
    .replace(
      /^\s*import\s+(?:React\s*,?\s*)?\{[^}]*\}\s+from\s+["']react["'];?\s*$/gm,
      ""
    )
    .replace(/^\s*import\s+React\s+from\s+["']react["'];?\s*$/gm, "")
    .replace(/\bexport\s+default\s+/g, "const CustomPreview = ")
    .trim()
}

function buildPreviewDocument(source: string, dark: boolean, runtime: string) {
  const inlineCode = `${runtime}
const {
  Fragment,
  StrictMode,
  createElement,
  useCallback,
  useDeferredValue,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  useTransition,
  startTransition,
} = React;

const container = document.getElementById("root");
const root = createRoot(container);

function renderError(error) {
  const message = error && error.stack ? error.stack : String(error);
  container.innerHTML = "";
  const panel = document.createElement("pre");
  panel.style.cssText = "margin:0;padding:24px;white-space:pre-wrap;color:#f87171;font:13px/1.6 ui-monospace,monospace;";
  panel.textContent = String(message);
  container.appendChild(panel);
}

try {
  ${source}
  root.render(createElement(CustomPreview));
} catch (error) {
  renderError(error);
}
`.replace(/<\/script/gi, "<\\/script")

  return `<!doctype html>
<html class="${dark ? "dark" : ""}">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <style>
      html, body, #root { min-height: 100%; }
      html, body { margin: 0; }
      body { background: ${dark ? "#0a0a0a" : "#ffffff"}; color: ${dark ? "#fafafa" : "#18181b"}; font-family: ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; }
      * { box-sizing: border-box; }
    </style>
  </head>
  <body>
    <div id="root"></div>
    <script>${inlineCode}</script>
  </body>
</html>`
}

export function CustomComponentPreview({
  className,
  code,
  height = 480,
  title = "Custom component preview",
}: {
  className?: string
  code: string
  height?: number
  title?: string
}) {
  const { resolvedTheme } = useTheme()
  const [document, setDocument] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let cancelled = false

    const timer = window.setTimeout(async () => {
      setLoading(true)
      setError(null)

      try {
        if (!code.trim()) {
          setDocument("")
          setLoading(false)
          return
        }

        const [Babel, runtime] = await Promise.all([
          import("@babel/standalone"),
          loadRuntime(),
        ])
        const result = Babel.transform(normalizeReactImports(code), {
          filename: "custom-component.tsx",
          presets: [["react", { runtime: "classic" }], "typescript"],
          sourceType: "module",
        })

        if (!result.code) throw new Error("Compilation produced no output.")
        if (!cancelled) {
          setDocument(
            buildPreviewDocument(result.code, resolvedTheme === "dark", runtime)
          )
        }
      } catch (compileError) {
        if (!cancelled) {
          setDocument("")
          setError(
            compileError instanceof Error
              ? compileError.message
              : String(compileError)
          )
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }, 320)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [code, resolvedTheme])

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-xl border border-line bg-muted/20",
        className
      )}
      style={{ minHeight: height }}
    >
      {document ? (
        <iframe
          title={title}
          sandbox="allow-scripts"
          referrerPolicy="no-referrer"
          srcDoc={document}
          className="block size-full border-0 bg-transparent"
          style={{ height }}
        />
      ) : (
        <div
          className="flex items-center justify-center p-6 text-center text-sm text-muted-foreground"
          style={{ height }}
        >
          {error ? (
            <div className="max-w-full">
              <TriangleAlertIcon className="mx-auto mb-3 size-5 text-destructive" />
              <p className="font-medium text-destructive">组件编译失败</p>
              <pre className="mt-3 max-h-56 overflow-auto text-left font-mono text-xs whitespace-pre-wrap">
                {error}
              </pre>
            </div>
          ) : (
            "输入组件源码后自动生成预览。"
          )}
        </div>
      )}

      {loading && document && (
        <div className="absolute inset-0 flex items-center justify-center bg-background/70 backdrop-blur-sm">
          <span className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2Icon className="size-4 animate-spin" />
            编译中…
          </span>
        </div>
      )}
    </div>
  )
}
