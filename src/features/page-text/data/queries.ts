import "server-only"

import { unstable_cache } from "next/cache"
import { getDb, schema } from "@/db"
import { LOCALE_TAGS, type Locale } from "@/i18n/config"

import {
  getProfile,
  getSiteSettings,
  PORTFOLIO_TAG,
} from "@/features/portfolio/data/queries"
import type { ProfileData } from "@/features/portfolio/data/types"

import {
  DESCRIPTION_FALLBACK_PAGE,
  getDefaultTemplate,
  PAGE_TEXT_FIELDS,
  type SeoPageId,
  type SeoTemplate,
  type SeoVariables,
} from "../lib/pages"
import {
  getSiteSeoDefault,
  SITE_SEO_FIELDS,
  type SiteSeoKey,
} from "../lib/site"
import { renderTemplate } from "../lib/template"

/** Saved templates keyed by `${page}:${locale}`. */
export const getSeoOverrides = unstable_cache(
  async (): Promise<Record<string, SeoTemplate>> => {
    const rows = await getDb().select().from(schema.seoPage)
    return Object.fromEntries(
      rows.map((row) => [
        `${row.page}:${row.locale}`,
        {
          title: row.title,
          description: row.description,
          tagline: row.tagline,
          heading: row.heading,
          intro: row.intro,
        },
      ])
    )
  },
  ["seo-pages"],
  { tags: [PORTFOLIO_TAG] }
)

/** The template in use: the saved one, with empty fields from the default. */
export function effectiveTemplate(
  overrides: Record<string, SeoTemplate>,
  page: SeoPageId,
  locale: Locale
): SeoTemplate {
  const fallback = getDefaultTemplate(page, locale)
  const saved = overrides[`${page}:${locale}`]
  return Object.fromEntries(
    PAGE_TEXT_FIELDS.map((field) => [
      field,
      saved?.[field]?.trim() || fallback[field],
    ])
  ) as SeoTemplate
}

export function profileVariables(profile: ProfileData): SeoVariables {
  return {
    name: profile.displayName,
    jobTitle: profile.jobTitle,
  }
}

export function formatPostDate(publishedAt: string, locale: Locale) {
  return new Intl.DateTimeFormat(LOCALE_TAGS[locale], {
    dateStyle: "long",
    timeZone: "UTC",
  }).format(new Date(publishedAt))
}

/** Rendered texts of a page: search and sharing, then its heading. */
export async function getPageSeo(
  page: SeoPageId,
  locale: Locale,
  variables: SeoVariables = {}
): Promise<SeoTemplate> {
  const [overrides, profile] = await Promise.all([
    getSeoOverrides(),
    getProfile(),
  ])
  const template = effectiveTemplate(overrides, page, locale)
  const values = { ...profileVariables(profile), ...variables }
  const rendered = Object.fromEntries(
    PAGE_TEXT_FIELDS.map((field) => [
      field,
      renderTemplate(template[field], values),
    ])
  ) as SeoTemplate

  if (!rendered.description && page !== DESCRIPTION_FALLBACK_PAGE) {
    const home = await getPageSeo(DESCRIPTION_FALLBACK_PAGE, locale)
    rendered.description = home.description
  }

  return rendered
}

/** Manifest, llms.txt and Markdown page texts, with the defaults filled in. */
export async function getSiteSeo(
  locale: Locale
): Promise<Record<SiteSeoKey, string>> {
  const fallbackPages = [
    ...new Set(
      SITE_SEO_FIELDS.map((field) =>
        "fallback" in field ? field.fallback : undefined
      ).filter((page): page is SeoPageId => Boolean(page))
    ),
  ]
  const [settings, profile, ...fallbacks] = await Promise.all([
    getSiteSettings(),
    getProfile(),
    ...fallbackPages.map((page) => getPageSeo(page, locale)),
  ])
  const values = profileVariables(profile)
  const descriptions = Object.fromEntries(
    fallbackPages.map((page, index) => [page, fallbacks[index]!.description])
  )

  return Object.fromEntries(
    SITE_SEO_FIELDS.map((field) => [
      field.key,
      renderTemplate(
        settings.siteSeo[field.key]?.trim() || getSiteSeoDefault(field, locale),
        values,
        { multiline: field.keepParagraphs }
      ) ||
        ((field as { fallback?: SeoPageId }).fallback
          ? descriptions[
              (field as { fallback?: SeoPageId }).fallback as SeoPageId
            ]
          : ""),
    ])
  ) as Record<SiteSeoKey, string>
}
