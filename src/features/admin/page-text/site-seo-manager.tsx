"use client"

import { useState, useTransition } from "react"
import { ImageIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { MediaPicker } from "@/features/media/components/media-picker"
import { getMediaUrl } from "@/features/media/lib/constants"
import {
  SITE_SEO_FIELDS,
  SITE_SEO_GROUPS,
  type SiteSeoGroup,
  type SiteSeoKey,
} from "@/features/page-text/lib/site"

import { saveSiteSeoAction } from "./actions"

type SiteSeoFieldDefinition = (typeof SITE_SEO_FIELDS)[number]

const SITE_SEO_LABEL_KEYS = {
  manifestName: "siteSeo.fields.manifestName",
  manifestShortName: "siteSeo.fields.manifestShortName",
  manifestDescription: "siteSeo.fields.manifestDescription",
  siteTitleZh: "siteSeo.fields.siteTitleZh",
  siteTitleEn: "siteSeo.fields.siteTitleEn",
  siteDescriptionZh: "siteSeo.fields.siteDescriptionZh",
  siteDescriptionEn: "siteSeo.fields.siteDescriptionEn",
  siteKeywordsZh: "siteSeo.fields.siteKeywordsZh",
  siteKeywordsEn: "siteSeo.fields.siteKeywordsEn",
  faviconUrl: "siteSeo.fields.faviconUrl",
  icon192Url: "siteSeo.fields.icon192Url",
  icon512Url: "siteSeo.fields.icon512Url",
  maskableUrl: "siteSeo.fields.maskableUrl",
  appleTouchUrl: "siteSeo.fields.appleTouchUrl",
  ogImageUrl: "siteSeo.fields.ogImageUrl",
  ogFallbackUrl: "siteSeo.fields.ogFallbackUrl",
  manifestThemeColor: "siteSeo.fields.manifestThemeColor",
  manifestBackgroundColor: "siteSeo.fields.manifestBackgroundColor",
  manifestLang: "siteSeo.fields.manifestLang",
  robotsNoindex: "siteSeo.fields.robotsNoindex",
  llmsIntro: "siteSeo.fields.llmsIntro",
  llmsAbout: "siteSeo.fields.llmsAbout",
  llmsExperience: "siteSeo.fields.llmsExperience",
  llmsEducation: "siteSeo.fields.llmsEducation",
  llmsProjects: "siteSeo.fields.llmsProjects",
  llmsBlog: "siteSeo.fields.llmsBlog",
  llmsBookmarks: "siteSeo.fields.llmsBookmarks",
  blogMdIntro: "siteSeo.fields.blogMdIntro",
  bookmarksMdIntro: "siteSeo.fields.bookmarksMdIntro",
} as const

const SITE_SEO_GROUP_KEYS = {
  site: {
    title: "siteSeo.groups.site.title",
    description: "siteSeo.groups.site.description",
  },
  icons: {
    title: "siteSeo.groups.icons.title",
    description: "siteSeo.groups.icons.description",
  },
  app: {
    title: "siteSeo.groups.app.title",
    description: "siteSeo.groups.app.description",
  },
  manifest: {
    title: "siteSeo.groups.manifest.title",
    description: "siteSeo.groups.manifest.description",
  },
  llms: {
    title: "siteSeo.groups.llms.title",
    description: "siteSeo.groups.llms.description",
  },
  markdown: {
    title: "siteSeo.groups.markdown.title",
    description: "siteSeo.groups.markdown.description",
  },
} as const satisfies Record<
  SiteSeoGroup,
  { title: string; description: string }
>

export function SiteSeoManager({
  initial,
}: {
  initial: Record<SiteSeoKey, string>
}) {
  const t = useTranslations("admin")
  const [values, setValues] = useState(initial)
  const [saved, setSaved] = useState(initial)
  const [isPending, startTransition] = useTransition()
  const dirty = SITE_SEO_FIELDS.some(
    (field) => values[field.key] !== saved[field.key]
  )

  const save = () => {
    startTransition(async () => {
      const changes = Object.fromEntries(
        SITE_SEO_FIELDS.filter(
          (field) => values[field.key] !== saved[field.key]
        ).map((field) => [field.key, values[field.key]])
      ) as Partial<Record<SiteSeoKey, string>>
      const result = await saveSiteSeoAction(changes)
      if (result.ok) {
        setSaved(values)
        toast.add({ type: "success", title: t("common.saved") })
      } else {
        toast.add({ type: "error", title: t("common.checkFields") })
      }
    })
  }

  return (
    <section className="overflow-hidden rounded-xl border border-line">
      <header className="border-b border-line px-4 py-3">
        <h2 className="text-base font-medium">{t("pageText.siteSeo")}</h2>
        <p className="text-sm text-muted-foreground">
          {t("pageText.siteSeoHint")}
        </p>
      </header>

      <div className="flex flex-col gap-7 p-4">
        {SITE_SEO_GROUPS.map((group) => {
          const fields = SITE_SEO_FIELDS.filter(
            (field) => field.group === group.id
          )
          const keys = SITE_SEO_GROUP_KEYS[group.id]

          return (
            <section key={group.id} className="flex flex-col gap-3">
              <div>
                <h3 className="text-sm font-medium">{t(keys.title)}</h3>
                <p className="text-xs text-muted-foreground">
                  {t(keys.description)}
                </p>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                {fields.map((field) =>
                  isMediaField(field) ? (
                    <SiteSeoMediaField
                      key={field.key}
                      field={field}
                      value={values[field.key]}
                      onChange={(value) =>
                        setValues((current) => ({
                          ...current,
                          [field.key]: value,
                        }))
                      }
                    />
                  ) : (
                    <SiteSeoTextField
                      key={field.key}
                      field={field}
                      value={values[field.key]}
                      onChange={(value) =>
                        setValues((current) => ({
                          ...current,
                          [field.key]: value,
                        }))
                      }
                    />
                  )
                )}
              </div>
            </section>
          )
        })}
      </div>

      <div className="flex items-center justify-end gap-3 border-t border-line px-4 py-3">
        {dirty && (
          <span className="text-xs text-muted-foreground">
            {t("pageText.unsaved")}
          </span>
        )}
        <Button type="button" disabled={isPending || !dirty} onClick={save}>
          {t("common.save")}
        </Button>
      </div>
    </section>
  )
}

function isMediaField(
  field: SiteSeoFieldDefinition
): field is SiteSeoFieldDefinition & { control: "media" } {
  return "control" in field && field.control === "media"
}

function SiteSeoTextField({
  field,
  value,
  onChange,
}: {
  field: SiteSeoFieldDefinition
  value: string
  onChange: (value: string) => void
}) {
  const t = useTranslations("admin")
  const Control = field.multiline ? Textarea : Input

  return (
    <div
      className={cn(
        "flex flex-col gap-1.5",
        field.multiline && "sm:col-span-2"
      )}
    >
      <label htmlFor={`site-${field.key}`} className="text-sm font-medium">
        {t(SITE_SEO_LABEL_KEYS[field.key as keyof typeof SITE_SEO_LABEL_KEYS])}
      </label>
      <Control
        id={`site-${field.key}`}
        value={value}
        rows={field.multiline ? 3 : undefined}
        onChange={(event) => onChange(event.target.value)}
      />
      <span className="text-right font-mono text-xs text-muted-foreground">
        {value.length} / {field.limit}
      </span>
    </div>
  )
}

function SiteSeoMediaField({
  field,
  value,
  onChange,
}: {
  field: SiteSeoFieldDefinition
  value: string
  onChange: (value: string) => void
}) {
  const t = useTranslations("admin")
  const [open, setOpen] = useState(false)

  return (
    <div className="flex flex-col gap-1.5 sm:col-span-2">
      <label htmlFor={`site-${field.key}`} className="text-sm font-medium">
        {t(SITE_SEO_LABEL_KEYS[field.key as keyof typeof SITE_SEO_LABEL_KEYS])}
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          id={`site-${field.key}`}
          className="font-mono text-xs"
          value={value}
          onChange={(event) => onChange(event.target.value)}
        />
        <Button
          type="button"
          variant="outline"
          className="shrink-0"
          onClick={() => setOpen(true)}
        >
          <ImageIcon />
          {t("siteSeo.openMedia")}
        </Button>
      </div>
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs text-muted-foreground">
          {t("siteSeo.mediaUrlHint")}
        </span>
        <span className="shrink-0 text-right font-mono text-xs text-muted-foreground">
          {value.length} / {field.limit}
        </span>
      </div>
      <MediaPicker
        open={open}
        onOpenChange={setOpen}
        kind="image"
        title={t("siteSeo.chooseMedia")}
        description={t("siteSeo.chooseMediaHint")}
        onSelect={(item) => onChange(getMediaUrl(item.key))}
      />
    </div>
  )
}
