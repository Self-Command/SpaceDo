"use client"

import { useState } from "react"
import { LOCALE_LABELS, LOCALES, type Locale } from "@/i18n/config"
import { useRouter } from "@/i18n/navigation"
import { localizedPath } from "@/i18n/path"
import { slugify } from "@/utils/slugify"
import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
import { ExternalLinkIcon, PlusIcon, XIcon } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { Controller, useFieldArray, useForm, useWatch } from "react-hook-form"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Field,
  FieldContent,
  FieldDescription,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { MediaField } from "@/features/media/components/media-field"
import type { MediaItem } from "@/features/media/types"

import { ConfirmDelete } from "../components/form/confirm-delete"
import { MarkdownEditor } from "../components/form/markdown-editor"
import { useActionSubmit } from "../hooks/use-action-submit"
import { deletePostAction, savePostAction } from "./actions"
import type { PostFormData } from "./queries"
import {
  postSchema,
  type PostInput,
  type PostStatus,
  type TranslationInput,
} from "./schema"

function emptyTranslation(locale: Locale): TranslationInput {
  return {
    locale,
    title: "",
    slug: "",
    description: "",
    content: "",
    status: "draft",
  }
}

export function PostEditor({
  id,
  initial,
}: {
  id: string | null
  initial: PostFormData | null
}) {
  const t = useTranslations("admin")
  const adminLocale = useLocale() as Locale
  const router = useRouter()
  const [cover, setCover] = useState<MediaItem | null>(initial?.cover ?? null)
  const form = useForm<PostInput>({
    resolver: zodResolver(postSchema),
    defaultValues: initial?.values ?? {
      coverId: null,
      publishedAt: format(new Date(), "yyyy-MM-dd"),
      pinned: false,
      translations: [emptyTranslation("zh")],
    },
  })
  const { control, register, setValue, getValues } = form
  const translations = useFieldArray({ control, name: "translations" })
  const watched = useWatch({ control, name: "translations" })
  const [activeLocale, setActiveLocale] = useState<Locale>(
    translations.fields[0]?.locale ?? "zh"
  )
  const activeIndex = Math.max(
    0,
    translations.fields.findIndex((field) => field.locale === activeLocale)
  )
  const prefix = `translations.${activeIndex}` as const
  const missingLocales = LOCALES.filter(
    (locale) => !translations.fields.some((field) => field.locale === locale)
  )
  const [manualSlugs, setManualSlugs] = useState(
    () => new Set(initial?.values.translations.map((item) => item.locale) ?? [])
  )

  const { onSubmit, isPending } = useActionSubmit(
    form,
    (values) => savePostAction(id, values),
    {
      successMessage: id ? t("blog.saved") : t("blog.created"),
      onSuccess: (result, values) => {
        setManualSlugs(new Set(values.translations.map((item) => item.locale)))
        if (
          !id &&
          "data" in result &&
          result.data &&
          typeof result.data === "object" &&
          "id" in result.data
        ) {
          router.replace(`/console/blog/${String(result.data.id)}`)
        }
      },
    }
  )

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className="grid min-h-0 gap-6 lg:grid-cols-[minmax(0,1fr)_21rem] lg:items-start"
    >
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <ToggleGroup
            variant="outline"
            size="sm"
            value={[activeLocale]}
            onValueChange={(next) =>
              next[0] && setActiveLocale(next[0] as Locale)
            }
          >
            {translations.fields.map((field, index) => (
              <ToggleGroupItem
                key={field.id}
                value={field.locale}
                className="gap-2"
              >
                {LOCALE_LABELS[field.locale]}
                <span
                  className={
                    watched?.[index]?.status === "published"
                      ? "size-1.5 rounded-full bg-emerald-500"
                      : "size-1.5 rounded-full bg-muted-foreground/40"
                  }
                />
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
          {missingLocales.map((locale) => (
            <Button
              key={locale}
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                translations.append(emptyTranslation(locale))
                setActiveLocale(locale)
              }}
            >
              <PlusIcon />
              {t("blog.addTranslation")} {LOCALE_LABELS[locale]}
            </Button>
          ))}
          {translations.fields.length > 1 && (
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={t("blog.removeTranslation")}
              onClick={() => {
                const remaining = translations.fields.filter(
                  (field) => field.locale !== activeLocale
                )
                translations.remove(activeIndex)
                setActiveLocale(remaining[0].locale)
              }}
            >
              <XIcon />
            </Button>
          )}
        </div>

        <div key={activeLocale} className="flex flex-col gap-4">
          <Field>
            <FieldLabel htmlFor="title" className="sr-only">
              {t("blog.postTitle")}
            </FieldLabel>
            <input
              id="title"
              placeholder={t("blog.postTitle")}
              className="min-w-0 flex-1 bg-transparent font-heading text-3xl font-medium tracking-tight outline-none placeholder:text-muted-foreground/60"
              {...register(`${prefix}.title`, {
                onChange: (event: React.ChangeEvent<HTMLInputElement>) => {
                  if (!manualSlugs.has(activeLocale)) {
                    setValue(`${prefix}.slug`, slugify(event.target.value), {
                      shouldDirty: true,
                    })
                  }
                },
              })}
            />
          </Field>
          <Controller
            control={control}
            name={`${prefix}.content`}
            render={({ field }) => (
              <MarkdownEditor
                value={field.value}
                onChange={field.onChange}
                layout="full"
              />
            )}
          />
        </div>
      </div>

      <aside className="flex flex-col gap-4 lg:sticky lg:top-[calc(var(--header-height)+(--spacing(6)))] lg:max-h-[calc(100svh-var(--header-height)-(--spacing(12)))] lg:overflow-y-auto lg:pr-1 lg:pb-2">
        <section
          key={activeLocale}
          className="flex flex-col gap-4 rounded-xl border border-line p-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-medium">
              {LOCALE_LABELS[activeLocale]}
            </h2>
            {initial?.values.translations.some(
              (item) =>
                item.locale === activeLocale && item.status === "published"
            ) && (
              <a
                href={localizedPath(
                  adminLocale,
                  `/blog/${getValues(`${prefix}.slug`)}`
                )}
                target="_blank"
                rel="noopener"
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                {t("common.view")}
                <ExternalLinkIcon className="size-3" />
              </a>
            )}
          </div>

          <Field orientation="horizontal">
            <FieldContent>
              <FieldLabel>{t("blog.published")}</FieldLabel>
              <FieldDescription>{t("blog.draftHint")}</FieldDescription>
            </FieldContent>
            <Controller
              control={control}
              name={`${prefix}.status`}
              render={({ field }) => (
                <Switch
                  checked={field.value === "published"}
                  onCheckedChange={(checked) =>
                    field.onChange(checked ? "published" : "draft")
                  }
                />
              )}
            />
          </Field>

          <Field>
            <FieldLabel htmlFor="slug">{t("blog.slug")}</FieldLabel>
            <Input
              id="slug"
              className="font-mono text-xs"
              {...register(`${prefix}.slug`, {
                onChange: () =>
                  setManualSlugs((current) =>
                    new Set(current).add(activeLocale)
                  ),
              })}
            />
          </Field>
          <Field>
            <FieldLabel htmlFor="description">
              {t("blog.descriptionField")}
            </FieldLabel>
            <Textarea
              id="description"
              rows={3}
              {...register(`${prefix}.description`)}
            />
          </Field>
        </section>

        <section className="flex flex-col gap-4 rounded-xl border border-line p-4">
          <h2 className="text-sm font-medium">{t("blog.allLanguages")}</h2>
          <Field>
            <FieldLabel>{t("blog.publishDate")}</FieldLabel>
            <Input type="date" {...register("publishedAt")} />
          </Field>
          <Field>
            <FieldLabel>{t("blog.cover")}</FieldLabel>
            <Controller
              control={control}
              name="coverId"
              render={({ field }) => (
                <MediaField
                  value={cover}
                  previewClassName="size-12"
                  onChange={(item) => {
                    setCover(item)
                    field.onChange(item?.id ?? null)
                  }}
                />
              )}
            />
          </Field>
          <Field orientation="horizontal">
            <FieldContent>
              <FieldLabel>{t("blog.pinned")}</FieldLabel>
            </FieldContent>
            <Controller
              control={control}
              name="pinned"
              render={({ field }) => (
                <Switch
                  checked={field.value}
                  onCheckedChange={field.onChange}
                />
              )}
            />
          </Field>
        </section>

        <div className="flex items-center gap-2">
          {id && (
            <ConfirmDelete
              title={t("blog.deleteTitle")}
              description={t("blog.deleteDescription")}
              onConfirm={async () => {
                await deletePostAction(id)
                toast.add({ type: "success", title: t("blog.deleted") })
                router.replace("/console/blog")
              }}
            />
          )}
          <Button type="submit" className="ml-auto" disabled={isPending}>
            {id ? t("common.save") : t("blog.create")}
          </Button>
        </div>
      </aside>
    </form>
  )
}

export function StatusBadge({ status }: { status: PostStatus }) {
  const t = useTranslations("admin")
  return (
    <Badge
      variant={status === "published" ? "secondary" : "outline"}
      className="gap-1.5"
    >
      <span
        className={
          status === "published"
            ? "size-1.5 rounded-full bg-emerald-500"
            : "size-1.5 rounded-full bg-muted-foreground/40"
        }
      />
      {status === "published" ? t("blog.published") : t("blog.draft")}
    </Badge>
  )
}
