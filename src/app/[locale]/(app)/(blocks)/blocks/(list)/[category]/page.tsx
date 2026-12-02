import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { messages } from "@/i18n/messages"
import { getCustomPageMetadata, localizedPath } from "@/i18n/metadata"
import { routing } from "@/i18n/routing"
import { hasLocale } from "next-intl"
import { getTranslations, setRequestLocale } from "next-intl/server"
import type { CollectionPage, WithContext } from "schema-dts"

import { AD_PLACEMENTS } from "@/config/ads"
import { blockCategories } from "@/config/registry"
import { jsonLdBreadcrumbList, JsonLdScript } from "@/lib/json-ld"
import { absoluteUrl } from "@/lib/utils"
import { BlockList } from "@/features/blocks/components/block-list"
import { getPublicBlocks } from "@/features/content/registry-content"
import type { PublicBlock } from "@/features/content/registry-content"

export const revalidate = false
export const dynamic = "force-static"
export const dynamicParams = false

export async function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    blockCategories.map((category) => ({
      locale,
      category: category.name,
    }))
  )
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/blocks/[category]">): Promise<Metadata> {
  const { category, locale } = await params
  if (!hasLocale(routing.locales, locale)) return {}

  const item = blockCategories.find((item) => item.name === category)

  if (!item) {
    return {}
  }

  const copy = messages[locale].blocks
  return getCustomPageMetadata(locale, `/blocks/${item.name}`, {
    title: copy.categories[item.name as keyof typeof copy.categories],
    description: copy.page.description,
  })
}

function getCollectionPageJsonLd(
  category: { name: string; title: string; description: string },
  blocks: PublicBlock[],
  title: string,
  description: string,
  locale: "zh" | "en"
): WithContext<CollectionPage> {
  const categoryUrl = localizedPath(locale, `/blocks/${category.name}`)
  const blocksUrl = localizedPath(locale, "/blocks")

  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": absoluteUrl(categoryUrl),
    name: title,
    description,
    url: absoluteUrl(categoryUrl),
    inLanguage: locale === "zh" ? "zh-CN" : "en",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: blocks.length,
      itemListElement: blocks.map((block, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: absoluteUrl(
          localizedPath(locale, `/blocks/${category.name}/${block.name}`)
        ),
      })),
    },
    isPartOf: {
      "@type": "CollectionPage",
      "@id": absoluteUrl(blocksUrl),
      name: messages[locale].blocks.page.title,
      url: absoluteUrl(blocksUrl),
    },
  }
}

export default async function BlocksPage({
  params,
}: PageProps<"/[locale]/blocks/[category]">) {
  const { category, locale: requestedLocale } = await params

  if (!hasLocale(routing.locales, requestedLocale)) {
    notFound()
  }

  const locale = requestedLocale
  setRequestLocale(locale)

  const blocks = await getPublicBlocks(locale, category)
  const nav = await getTranslations("nav")
  const blockCopy = messages[locale].blocks

  const categoryItem = blockCategories.find((item) => item.name === category)

  return (
    <>
      {categoryItem && (
        <JsonLdScript
          data={getCollectionPageJsonLd(
            categoryItem,
            blocks,
            blockCopy.categories[
              categoryItem.name as keyof typeof blockCopy.categories
            ],
            blockCopy.page.description,
            locale
          )}
        />
      )}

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
          {
            name:
              blockCopy.categories[
                category as keyof typeof blockCopy.categories
              ] ||
              categoryItem?.title ||
              category,
            href: localizedPath(locale, `/blocks/${category}`),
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
