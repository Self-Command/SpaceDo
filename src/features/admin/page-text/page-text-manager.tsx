"use client"

import { useState, useTransition } from "react"
import { RotateCcwIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import {
  ON_PAGE_LIMITS,
  PAGE_TEXT_FIELDS,
  SEO_LIMITS,
  type SeoPageId,
  type SeoTemplate,
  type SeoVariable,
} from "@/features/page-text/lib/pages"
import { renderTemplate } from "@/features/page-text/lib/template"

import { saveSeoPageAction } from "./actions"

type Templates = Record<"zh" | "en", SeoTemplate>

export type PageTextPage = {
  id: SeoPageId
  path: string
  locales: readonly ("zh" | "en")[]
  variables: readonly SeoVariable[]
  onPage: boolean
  initial: Templates
  defaults: Templates
  samples: Record<"zh" | "en", Partial<Record<SeoVariable, string>>>
  urls: Record<"zh" | "en", string>
}

export function PageTextManager({ pages }: { pages: PageTextPage[] }) {
  return (
    <div className="flex flex-col gap-4">
      {pages.map((page) => (
        <PageTextCard key={page.id} page={page} />
      ))}
    </div>
  )
}

function PageTextCard({ page }: { page: PageTextPage }) {
  const t = useTranslations("admin")
  const [values, setValues] = useState(page.initial)
  const [saved, setSaved] = useState(page.initial)
  const [locale, setLocale] = useState<"zh" | "en">(page.locales[0])
  const [lastField, setLastField] = useState<keyof SeoTemplate>("title")
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [isPending, startTransition] = useTransition()
  const fields = page.onPage
    ? PAGE_TEXT_FIELDS
    : (["title", "description"] as const)
  const dirty = page.locales.some((item) =>
    fields.some((field) => values[item][field] !== saved[item][field])
  )

  const setField = (field: keyof SeoTemplate, value: string) => {
    setValues((current) => ({
      ...current,
      [locale]: { ...current[locale], [field]: value },
    }))
  }

  const save = () => {
    startTransition(async () => {
      const result = await saveSeoPageAction({
        page: page.id,
        entries: page.locales.map((item) => ({
          locale: item,
          ...values[item],
        })),
      })
      if (result.ok) {
        setSaved(values)
        setErrors({})
        toast.add({ type: "success", title: t("common.saved") })
      } else {
        setErrors(result.fieldErrors ?? {})
        toast.add({ type: "error", title: t("common.checkFields") })
      }
    })
  }

  const reset = () => {
    setValues((current) => ({ ...current, [locale]: page.defaults[locale] }))
  }

  return (
    <section className="overflow-hidden rounded-xl border border-line">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-3">
        <div className="flex min-w-0 items-baseline gap-2">
          <h2 className="text-base font-medium">
            {t(`pageText.pages.${page.id}`)}
          </h2>
          <code className="truncate font-mono text-xs text-muted-foreground">
            {page.path}
          </code>
        </div>
        {dirty && (
          <span className="text-xs text-muted-foreground">
            {t("pageText.unsaved")}
          </span>
        )}
      </header>

      <div className="flex flex-col gap-4 p-4">
        <ToggleGroup
          variant="outline"
          size="sm"
          value={[locale]}
          onValueChange={(next) => next[0] && setLocale(next[0] as "zh" | "en")}
        >
          {page.locales.map((item) => (
            <ToggleGroupItem key={item} value={item}>
              {item === "zh" ? "中文" : "English"}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>

        <TemplateField
          id={`${page.id}-${locale}-title`}
          label={t("pageText.fields.title")}
          value={values[locale].title}
          max={SEO_LIMITS.title}
          error={errors[`${locale}.title`]}
          onFocus={() => setLastField("title")}
          onChange={(value) => setField("title", value)}
        />
        <TemplateField
          id={`${page.id}-${locale}-description`}
          label={t("pageText.fields.description")}
          value={values[locale].description}
          max={SEO_LIMITS.description}
          multiline
          error={errors[`${locale}.description`]}
          onFocus={() => setLastField("description")}
          onChange={(value) => setField("description", value)}
        />

        <SearchPreview
          title={renderTemplate(values[locale].title, page.samples[locale])}
          description={
            renderTemplate(values[locale].description, page.samples[locale]) ||
            t("pageText.emptyPreview")
          }
          url={page.urls[locale]}
        />

        {page.onPage && (
          <>
            <TemplateField
              id={`${page.id}-${locale}-tagline`}
              label={t("pageText.fields.tagline")}
              value={values[locale].tagline}
              max={ON_PAGE_LIMITS.tagline}
              error={errors[`${locale}.tagline`]}
              onFocus={() => setLastField("tagline")}
              onChange={(value) => setField("tagline", value)}
            />
            <TemplateField
              id={`${page.id}-${locale}-heading`}
              label={t("pageText.fields.heading")}
              value={values[locale].heading}
              max={ON_PAGE_LIMITS.heading}
              error={errors[`${locale}.heading`]}
              onFocus={() => setLastField("heading")}
              onChange={(value) => setField("heading", value)}
            />
            <TemplateField
              id={`${page.id}-${locale}-intro`}
              label={t("pageText.fields.intro")}
              value={values[locale].intro}
              max={ON_PAGE_LIMITS.intro}
              multiline
              error={errors[`${locale}.intro`]}
              onFocus={() => setLastField("intro")}
              onChange={(value) => setField("intro", value)}
            />
            <HeadingPreview
              tagline={renderTemplate(
                values[locale].tagline,
                page.samples[locale]
              )}
              heading={renderTemplate(
                values[locale].heading,
                page.samples[locale]
              )}
              intro={renderTemplate(values[locale].intro, page.samples[locale])}
              labels={{
                preview: t("pageText.pagePreview"),
                empty: t("pageText.emptyPreview"),
              }}
            />
          </>
        )}

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs text-muted-foreground">
            {t("pageText.variables")}
          </span>
          {page.variables.map((variable) => (
            <Button
              key={variable}
              type="button"
              variant="outline"
              size="xs"
              className="font-mono"
              onClick={() => {
                const input = document.querySelector<
                  HTMLInputElement | HTMLTextAreaElement
                >(`#${page.id}-${locale}-${lastField}`)
                if (!input) return
                const start = input.selectionStart ?? input.value.length
                const end = input.selectionEnd ?? input.value.length
                setField(
                  lastField,
                  `${input.value.slice(0, start)}{${variable}}${input.value.slice(end)}`
                )
                requestAnimationFrame(() => {
                  const token = `{${variable}}`
                  input.focus()
                  input.setSelectionRange(
                    start + token.length,
                    start + token.length
                  )
                })
              }}
            >
              {`{${variable}}`}
            </Button>
          ))}
        </div>
      </div>

      <footer className="flex items-center justify-end gap-2 border-t border-line px-4 py-3">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          disabled={isPending}
          onClick={reset}
        >
          <RotateCcwIcon />
          {t("pageText.reset")}
        </Button>
        <Button
          type="button"
          size="sm"
          disabled={isPending || !dirty}
          onClick={save}
        >
          {t("common.save")}
        </Button>
      </footer>
    </section>
  )
}

function TemplateField({
  id,
  label,
  value,
  max,
  multiline,
  error,
  onFocus,
  onChange,
}: {
  id: string
  label: string
  value: string
  max: number
  multiline?: boolean
  error?: string
  onFocus: () => void
  onChange: (value: string) => void
}) {
  const Control = multiline ? Textarea : Input
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <Control
        id={id}
        value={value}
        rows={multiline ? 3 : undefined}
        aria-invalid={Boolean(error)}
        onFocus={onFocus}
        onChange={(event) => onChange(event.target.value)}
      />
      {error && <span className="text-xs text-destructive">{error}</span>}
      <span className="text-right font-mono text-xs text-muted-foreground">
        {value.length} / {max}
      </span>
    </div>
  )
}

function SearchPreview({
  title,
  description,
  url,
}: {
  title: string
  description: string
  url: string
}) {
  const t = useTranslations("admin")

  return (
    <div className="flex flex-col gap-1 rounded-lg bg-muted/50 p-4">
      <p className="text-xs text-muted-foreground">
        {t("pageText.searchPreview")}
      </p>
      <p className="truncate text-xs text-emerald-700 dark:text-emerald-400">
        {url}
      </p>
      <p className="truncate text-lg/snug text-blue-700 dark:text-blue-400">
        {title || t("pageText.emptyPreview")}
      </p>
      <p className="line-clamp-2 text-sm text-muted-foreground">
        {description}
      </p>
    </div>
  )
}

function HeadingPreview({
  tagline,
  heading,
  intro,
  labels,
}: {
  tagline: string
  heading: string
  intro: string
  labels: { preview: string; empty: string }
}) {
  return (
    <div className="flex flex-col gap-1.5 rounded-lg bg-muted/50 p-4">
      <p className="text-xs text-muted-foreground">{labels.preview}</p>
      <p className="font-mono text-xs text-muted-foreground">
        {tagline || labels.empty}
      </p>
      <p className="font-heading text-2xl font-medium tracking-tight text-balance">
        {heading || labels.empty}
      </p>
      {intro && (
        <p className="text-sm text-pretty text-muted-foreground">{intro}</p>
      )}
    </div>
  )
}
