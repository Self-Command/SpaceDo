import type { Metadata } from "next"
import Link from "next/link"
import { notFound } from "next/navigation"
import { getCustomPageMetadata, localizedPath } from "@/i18n/metadata"
import { routing } from "@/i18n/routing"
import { toFormatLocale } from "@/utils/format"
import { hasLocale } from "next-intl"
import { getTranslations } from "next-intl/server"

import { jsonLdBreadcrumbList, JsonLdScript } from "@/lib/json-ld"
import {
  PageHeading,
  PageHeadingDescription,
  PageHeadingTagline,
  PageHeadingTitle,
} from "@/components/page-heading"
import { getContentConfig } from "@/features/portfolio/data/queries"
import {
  WakatimeDashboard,
  WakatimeRangeSelector,
  WakatimeUnavailable,
} from "@/features/wakatime/components/wakatime-dashboard"
import { getWakatimeSnapshot } from "@/features/wakatime/lib/fetch-wakatime"
import { parseWakatimeRange } from "@/features/wakatime/lib/ranges"

export const revalidate = 3600

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()

  const t = await getTranslations("wakatime")
  return getCustomPageMetadata(locale, "/stats", {
    title: t("meta.title"),
    description: t("meta.description"),
  })
}

export default async function StatsPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>
  searchParams: Promise<{ range?: string | string[] }>
}) {
  const { locale: requestedLocale } = await params
  if (!hasLocale(routing.locales, requestedLocale)) notFound()

  const { range: rangeParam } = await searchParams
  const range = parseWakatimeRange(rangeParam)
  const [t, nav, contentConfig] = await Promise.all([
    getTranslations("wakatime"),
    getTranslations("nav"),
    getContentConfig(),
  ])
  const result =
    !contentConfig.analytics.enabled || !contentConfig.analytics.wakatimeEnabled
      ? ({ status: "disabled" } as const)
      : await getWakatimeSnapshot(range, contentConfig.analytics.wakatimeApiKey)
  const formatLocale = toFormatLocale(requestedLocale)

  return (
    <>
      <JsonLdScript
        data={jsonLdBreadcrumbList([
          {
            name: nav("home"),
            href: localizedPath(requestedLocale, "/"),
          },
          {
            name: t("navLabel"),
            href: localizedPath(requestedLocale, "/stats"),
          },
        ])}
      />

      <div className="min-h-svh">
        <PageHeading>
          <PageHeadingTagline>{t("tagline")}</PageHeadingTagline>
          <PageHeadingTitle>{t("heading")}</PageHeadingTitle>
          <PageHeadingDescription>{t("description")}</PageHeadingDescription>
        </PageHeading>

        <div className="h-4" />
        <WakatimeRangeSelector locale={formatLocale} selected={range} />
        <div className="h-4" />

        {result.status === "ok" ? (
          <WakatimeDashboard locale={formatLocale} snapshot={result.snapshot} />
        ) : (
          <WakatimeUnavailable reason={result.status} />
        )}

        {result.status !== "ok" && (
          <div className="screen-line-top h-4">
            <p className="px-1 pt-4 text-xs text-muted-foreground">
              <Link href="https://wakatime.com" className="link-underline">
                {t("sourceName")}
              </Link>
            </p>
          </div>
        )}
      </div>
    </>
  )
}
