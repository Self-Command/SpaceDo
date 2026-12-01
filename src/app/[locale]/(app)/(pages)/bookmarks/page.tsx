import { Suspense } from "react"
import type { Metadata } from "next"
import { notFound } from "next/navigation"
import {
  getCustomPageMetadata,
  getMetadataCopy,
  getPageMetadata,
  localizedPath,
} from "@/i18n/metadata"
import { routing } from "@/i18n/routing"
import { hasLocale } from "next-intl"
import { getTranslations } from "next-intl/server"
import type { CollectionPage, WithContext } from "schema-dts"

import { getWebsiteJsonLdId } from "@/config/json-ld"
import { jsonLdBreadcrumbList, JsonLdScript } from "@/lib/json-ld"
import { absoluteUrl } from "@/lib/utils"
import {
  PageHeading,
  PageHeadingDescription,
  PageHeadingTagline,
  PageHeadingTitle,
} from "@/components/page-heading"
import { BookmarkBook } from "@/features/bookmark/components/bookmark-book"
import { BookmarkFilters } from "@/features/bookmark/components/bookmark-filters"
import { BookmarkList } from "@/features/bookmark/components/bookmark-list"
import { BookmarkListFiltered } from "@/features/bookmark/components/bookmark-list-filtered"
import { sortBookmarksNewestFirst } from "@/features/bookmark/lib/sort"
import {
  BOOKMARK_CATEGORY_TO_PARAM,
  type BookmarkListEntry,
} from "@/features/bookmark/types"
import {
  getPublicBookmarks,
  getPublicPageText,
} from "@/features/content/public-content"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const pageText = await getPublicPageText("bookmarks", locale)
  if (pageText) {
    return getCustomPageMetadata(locale, "/bookmarks", {
      title: pageText.title,
      description: pageText.description,
    })
  }
  return getPageMetadata(locale, "/bookmarks", "bookmarks")
}

function getCollectionPageJsonLd(
  items: { url: string }[],
  copy: { description: string; title: string },
  locale: "zh" | "en"
): WithContext<CollectionPage> {
  const pageUrl = localizedPath(locale, "/bookmarks")

  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": absoluteUrl(pageUrl),
    name: copy.title,
    description: copy.description,
    url: absoluteUrl(pageUrl),
    inLanguage: locale === "zh" ? "zh-CN" : "en",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: items.length,
      itemListElement: items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: item.url,
      })),
    },
    isPartOf: { "@id": getWebsiteJsonLdId(locale) },
  }
}

export default async function Page({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale: requestedLocale } = await params
  if (!hasLocale(routing.locales, requestedLocale)) notFound()
  const locale = requestedLocale
  const t = await getTranslations("bookmarks")
  const nav = await getTranslations("nav")
  const copy = getMetadataCopy(locale, "bookmarks")
  const pageText = await getPublicPageText("bookmarks", locale)
  const bookmarks = sortBookmarksNewestFirst(await getPublicBookmarks(locale))
  const entries = bookmarks.map<BookmarkListEntry>((bookmark) => ({
    url: bookmark.url,
    category: BOOKMARK_CATEGORY_TO_PARAM[bookmark.category],
    card: <BookmarkBook bookmark={bookmark} surface="list" />,
  }))

  return (
    <>
      <JsonLdScript data={getCollectionPageJsonLd(bookmarks, copy, locale)} />

      <JsonLdScript
        data={jsonLdBreadcrumbList([
          {
            name: nav("home"),
            href: localizedPath(locale, "/"),
          },
          {
            name: nav("bookmarks"),
            href: localizedPath(locale, "/bookmarks"),
          },
        ])}
      />

      <div className="min-h-svh">
        <PageHeading>
          <PageHeadingTagline>
            {pageText?.tagline || t("tagline")}
          </PageHeadingTagline>
          <PageHeadingTitle>
            {pageText?.heading || t("heading")}
          </PageHeadingTitle>
          <PageHeadingDescription>
            {pageText?.intro || t("description")}
          </PageHeadingDescription>
        </PageHeading>

        <div className="h-4" />

        <div className="screen-line-bottom flex h-px" />

        <Suspense fallback={<div className="h-12" />}>
          <BookmarkFilters />
        </Suspense>

        <div className="screen-line-top screen-line-bottom before:z-1">
          <div className="stripe-divider" />
        </div>

        <Suspense fallback={<BookmarkList entries={entries} />}>
          <BookmarkListFiltered entries={entries} />
        </Suspense>

        <div className="h-4" />
      </div>
    </>
  )
}
