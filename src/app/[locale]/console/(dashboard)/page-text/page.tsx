import type { Metadata } from "next"
import { isLocale, type Locale } from "@/i18n/config"
import { getLocale, getTranslations } from "next-intl/server"

import { SITE_INFO } from "@/config/site"
import {
  AdminPage,
  AdminPageHeader,
} from "@/features/admin/components/admin-page"
import { getAdminPageMetadata } from "@/features/admin/lib/metadata"
import { requireAdmin } from "@/features/admin/lib/session"
import { PageTextManager } from "@/features/admin/page-text/page-text-manager"
import { SiteSeoManager } from "@/features/admin/page-text/site-seo-manager"
import { getPublishedPosts } from "@/features/blog/data/queries"
import { blogPath, postPath } from "@/features/blog/lib/paths"
import {
  effectiveTemplate,
  formatPostDate,
  getSeoOverrides,
  getSiteSeo,
  profileVariables,
} from "@/features/page-text/data/queries"
import {
  getDefaultTemplate,
  SEO_PAGES,
  type SeoPageId,
  type SeoVariables,
} from "@/features/page-text/lib/pages"
import { getProfile } from "@/features/portfolio/data/queries"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  return getAdminPageMetadata((await params).locale, "pageText")
}

const HOST = new URL(SITE_INFO.url).host

function pathFor(page: SeoPageId, locale: Locale, slug?: string) {
  switch (page) {
    case "home":
      return "/"
    case "blog":
      return blogPath(locale)
    case "blogPost":
      return slug ? postPath(locale, slug) : `${blogPath(locale)}/example-post`
    case "bookmarks":
      return "/bookmarks"
    case "notFound":
      return "/a-missing-page"
    default:
      return `/${page}`
  }
}

export default async function AdminPageTextPage() {
  await requireAdmin()
  const requestedLocale = await getLocale()
  const locale: Locale = isLocale(requestedLocale) ? requestedLocale : "zh"
  const t = await getTranslations("admin")
  const payload = await Promise.all([
    getSeoOverrides(),
    getProfile(),
    getSiteSeo("zh"),
    getSiteSeo("en"),
  ]).catch(() => null)

  if (!payload) {
    return (
      <AdminPage className="max-w-3xl">
        <AdminPageHeader
          title={t("pageText.title")}
          description={t("setup.description")}
        />
        <div className="rounded-xl border border-line p-6 text-sm text-muted-foreground">
          {t("setup.title")}
        </div>
      </AdminPage>
    )
  }

  const [overrides, profile, siteSeoZh, siteSeoEn] = payload
  const latestPosts = Object.fromEntries(
    await Promise.all(
      (["zh", "en"] as const).map(
        async (locale) =>
          [locale, (await getPublishedPosts(locale))[0]] as const
      )
    )
  )
  const base = profileVariables(profile)

  return (
    <AdminPage className="max-w-3xl">
      <AdminPageHeader
        title={t("pageText.title")}
        description={t("pageText.description")}
      />

      <PageTextManager
        pages={SEO_PAGES.map((page) => {
          const byLocale = <T,>(fn: (locale: Locale) => T) =>
            Object.fromEntries(
              page.locales.map((locale) => [locale, fn(locale)])
            ) as Record<"zh" | "en", T>

          return {
            id: page.id,
            path: page.path,
            locales: page.locales,
            variables: page.variables,
            onPage: page.onPage,
            initial: byLocale((locale) =>
              effectiveTemplate(overrides, page.id, locale)
            ),
            defaults: byLocale((locale) => getDefaultTemplate(page.id, locale)),
            samples: byLocale<SeoVariables>((locale) => {
              if (page.id !== "blogPost") return base
              const post = latestPosts[locale]
              return {
                ...base,
                postTitle: post?.title ?? "Example post title",
                postSummary:
                  post?.summary ?? "A short summary of the post goes here.",
                postDate: formatPostDate(
                  post?.publishedAt ?? new Date().toISOString(),
                  locale
                ),
              }
            }),
            urls: byLocale(
              (locale) =>
                HOST +
                pathFor(page.id, locale, latestPosts[locale]?.slug).replace(
                  /\/$/,
                  ""
                )
            ),
          }
        })}
      />

      <SiteSeoManager
        initial={{
          ...(locale === "en" ? siteSeoEn : siteSeoZh),
          siteTitleZh: siteSeoZh.siteTitleZh,
          siteTitleEn: siteSeoEn.siteTitleEn,
          siteDescriptionZh: siteSeoZh.siteDescriptionZh,
          siteDescriptionEn: siteSeoEn.siteDescriptionEn,
          siteKeywordsZh: siteSeoZh.siteKeywordsZh,
          siteKeywordsEn: siteSeoEn.siteKeywordsEn,
        }}
      />
    </AdminPage>
  )
}
