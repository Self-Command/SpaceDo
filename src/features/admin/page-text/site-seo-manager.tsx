"use client"

import { useState, useTransition } from "react"
import { useTranslations } from "next-intl"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import { SITE_SEO_FIELDS, type SiteSeoKey } from "@/features/page-text/lib/site"

import { saveSiteSeoAction } from "./actions"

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
      const result = await saveSiteSeoAction(values)
      if (result.ok) {
        setSaved(values)
        toast.add({ type: "success", title: t("common.saved") })
      } else {
        toast.add({ type: "error", title: t("common.checkFields") })
      }
    })
  }

  return (
    <section className="flex flex-col gap-5 rounded-xl border border-line p-4">
      <div>
        <h2 className="text-base font-medium">{t("pageText.siteSeo")}</h2>
        <p className="text-sm text-muted-foreground">
          {t("pageText.siteSeoHint")}
        </p>
      </div>
      {SITE_SEO_FIELDS.map((field) => {
        const Control = field.multiline ? Textarea : Input
        return (
          <div key={field.key} className="flex flex-col gap-1.5">
            <label
              htmlFor={`site-${field.key}`}
              className="text-sm font-medium"
            >
              {t(
                SITE_SEO_LABEL_KEYS[
                  field.key as keyof typeof SITE_SEO_LABEL_KEYS
                ]
              )}
            </label>
            <Control
              id={`site-${field.key}`}
              value={values[field.key]}
              rows={field.multiline ? 3 : undefined}
              onChange={(event) =>
                setValues((current) => ({
                  ...current,
                  [field.key]: event.target.value,
                }))
              }
            />
            <span className="text-right font-mono text-xs text-muted-foreground">
              {values[field.key].length} / {field.limit}
            </span>
          </div>
        )
      })}
      <div className="flex justify-end">
        <Button type="button" disabled={isPending || !dirty} onClick={save}>
          {t("common.save")}
        </Button>
      </div>
    </section>
  )
}
