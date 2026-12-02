import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getCustomPageMetadata, localizedPath } from "@/i18n/metadata"
import { routing } from "@/i18n/routing"
import { hasLocale } from "next-intl"
import { getTranslations } from "next-intl/server"

import { jsonLdBreadcrumbList, JsonLdScript } from "@/lib/json-ld"
import {
  PageHeading,
  PageHeadingDescription,
  PageHeadingTagline,
  PageHeadingTitle,
} from "@/components/page-heading"
import { TimescaleIntroScroll } from "@/registry/components/timescale"
import { getPublicMarketingContent } from "@/features/content/marketing-content"
import { getPageSeo } from "@/features/page-text/data/queries"
import { Timeline } from "@/features/portfolio/components/timeline"
import { TIMELINE_MILESTONES } from "@/features/portfolio/data/timeline"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const copy = await getPageSeo("timeline", locale)
  return getCustomPageMetadata(locale, "/timeline", copy)
}

export default async function TimelinePage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale: requestedLocale } = await params
  if (!hasLocale(routing.locales, requestedLocale)) notFound()
  const t = await getTranslations("timeline")
  const nav = await getTranslations("nav")
  const marketing = await getPublicMarketingContent(requestedLocale)
  const milestones = marketing
    ? marketing.timeline.map((item) => ({
        year: item.year,
        content: item.content,
      }))
    : TIMELINE_MILESTONES

  return (
    <>
      <JsonLdScript
        data={jsonLdBreadcrumbList([
          {
            name: nav("home"),
            href: localizedPath(requestedLocale, "/"),
          },
          {
            name: nav("timeline"),
            href: localizedPath(requestedLocale, "/timeline"),
          },
        ])}
      />

      <PageHeading>
        <PageHeadingTagline>{t("tagline")}</PageHeadingTagline>
        <PageHeadingTitle>{t("heading")}</PageHeadingTitle>
        <PageHeadingDescription>{t("description")}</PageHeadingDescription>
      </PageHeading>

      <div className="h-4" />
      <div className="screen-line-top h-3" />

      {milestones.length === 0 ? (
        <div className="screen-line-top screen-line-bottom p-8 text-center">
          <p className="font-mono text-sm">{t("empty.title")}</p>
          <p className="mt-2 text-sm text-muted-foreground">
            {t("empty.description")}
          </p>
        </div>
      ) : (
        <>
          <TimescaleIntroScroll>
            <Timeline
              milestones={milestones}
              orientation="horizontal"
              className="hidden md:flex"
            />
          </TimescaleIntroScroll>

          <Timeline
            milestones={milestones}
            orientation="vertical"
            className="px-4 md:hidden"
          />
        </>
      )}

      <div className="screen-line-top h-4" />
    </>
  )
}
