import type { Metadata } from "next"
import { notFound } from "next/navigation"
import {
  getCustomPageMetadata,
  getMetadataCopy,
  localizedPath,
} from "@/i18n/metadata"
import { routing } from "@/i18n/routing"
import { hasLocale } from "next-intl"
import { getTranslations, setRequestLocale } from "next-intl/server"
import type { CollectionPage, WithContext } from "schema-dts"

import { AD_PLACEMENTS } from "@/config/ads"
import { getWebsiteJsonLdId } from "@/config/json-ld"
import { jsonLdBreadcrumbList, JsonLdScript } from "@/lib/json-ld"
import { absoluteUrl } from "@/lib/utils"
import { BlockList } from "@/features/blocks/components/block-list"
import { getPublicBlocks } from "@/features/content/registry-content"
import type { PublicBlock } from "@/features/content/registry-content"
import { getPageSeo } from "@/features/page-text/data/queries"

export const dynamic = "force-static"
export const revalidate = false

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/blocks">): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const copy = await getPageSeo("blocks", locale)
  return getCustomPageMetadata(locale, "/blocks", copy)
}

function getCollectionPageJsonLd(
  blocks: PublicBlock[],
  copy: { description: string; title: string },
  locale: "zh" | "en"
): WithContext<CollectionPage> {
  const pageUrl = localizedPath(locale, "/blocks")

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
      numberOfItems: blocks.length,
      itemListElement: blocks.map((block, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: absoluteUrl(
          localizedPath(
            locale,
            `/blocks/${block.sourceCategories?.[0] ?? block.categories?.[0]}/${block.name}`
          )
        ),
      })),
    },
    isPartOf: { "@id": getWebsiteJsonLdId(locale) },
  }
}

export default async function BlocksPage({
  params,
}: PageProps<"/[locale]/blocks">) {
  const { locale: requestedLocale } = await params

  if (!hasLocale(routing.locales, requestedLocale)) {
    notFound()
  }

  const locale = requestedLocale
  setRequestLocale(locale)
  const blocks = await getPublicBlocks(locale)
  const nav = await getTranslations("nav")
  const copy = getMetadataCopy(locale, "blocks")

  return (
    <>
      <JsonLdScript data={getCollectionPageJsonLd(blocks, copy, locale)} />

      <JsonLdScript
        data={jsonLdBreadcrumbList([
          {
            name: nav("home"),
            href: localizedPath(locale, "/"),
          },
          {
            name: nav("blocks"),
            href: localizedPath(locale, "/blocks"),
          },
        ])}
      />

      <BlockList
        blocks={blocks}
        locale={locale}
        showAds={AD_PLACEMENTS.blocks}
      />
    </>
  )
}
