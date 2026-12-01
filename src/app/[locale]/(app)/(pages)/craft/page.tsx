import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getPageMetadata, localizedPath } from "@/i18n/metadata"
import { routing } from "@/i18n/routing"
import { hasLocale } from "next-intl"
import { getTranslations } from "next-intl/server"

import { AD_PLACEMENTS, CARBON_ADS } from "@/config/ads"
import { jsonLdBreadcrumbList, JsonLdScript } from "@/lib/json-ld"
import { CarbonAds } from "@/components/carbon-ads"
import {
  PageHeading,
  PageHeadingTagline,
  PageHeadingTitle,
} from "@/components/page-heading"
import { WorkbenchEmptyState } from "@/components/workbench-empty-state"
import { CraftItem } from "@/features/craft/components/craft-item"
import { CRAFTS } from "@/features/craft/data"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  return getPageMetadata(locale, "/craft", "craft")
}

export default async function CraftPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale: requestedLocale } = await params
  if (!hasLocale(routing.locales, requestedLocale)) notFound()
  const t = await getTranslations("craft")
  const nav = await getTranslations("nav")

  return (
    <>
      <JsonLdScript
        data={jsonLdBreadcrumbList([
          {
            name: nav("home"),
            href: localizedPath(requestedLocale, "/"),
          },
          {
            name: nav("craft"),
            href: localizedPath(requestedLocale, "/craft"),
          },
        ])}
      />

      <div className="min-h-svh">
        <PageHeading>
          <PageHeadingTagline>{t("tagline")}</PageHeadingTagline>
          <PageHeadingTitle>{t("title")}</PageHeadingTitle>
        </PageHeading>

        <div className="h-4" />

        {CRAFTS.length === 0 ? (
          <WorkbenchEmptyState
            section={t("tagline")}
            index="00"
            title={t("empty.title")}
            description={t("empty.description")}
            note={t("empty.note")}
            slots={[
              {
                title: t("empty.slots.stills.title"),
                description: t("empty.slots.stills.description"),
                kind: "image",
              },
              {
                title: t("empty.slots.motion.title"),
                description: t("empty.slots.motion.description"),
                kind: "video",
              },
              {
                title: t("empty.slots.process.title"),
                description: t("empty.slots.process.description"),
                kind: "process",
              },
            ]}
            primaryAction={{
              label: t("empty.browseBlocks"),
              href: "/blocks",
            }}
            secondaryAction={{
              label: t("empty.buildLog"),
              href: "https://github.com/Self-Command/SpaceDo",
              external: true,
            }}
          />
        ) : (
          <>
            {CARBON_ADS && AD_PLACEMENTS.craft && (
              <>
                <div className="screen-line-bottom h-px" />
                <div className="flex justify-center p-4">
                  <CarbonAds />
                </div>
              </>
            )}

            <ul>
              {CRAFTS.map((craft, index) => (
                <li key={craft.description} className="group/craft">
                  <div className="stripe-divider h-12 group-first/craft:hidden" />
                  <CraftItem
                    className="screen-line-top screen-line-bottom"
                    craft={craft}
                    figureNumber={index + 1}
                    // The first two can share the first screen, so either may
                    // be the LCP element.
                    imageLoading={index < 2 ? "eager" : "lazy"}
                  />
                </li>
              ))}
            </ul>
          </>
        )}

        <div className="h-4" />
      </div>
    </>
  )
}
