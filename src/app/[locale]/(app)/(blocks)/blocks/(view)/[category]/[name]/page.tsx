import { cache } from "react"
import type { Metadata, Route } from "next"
import { notFound } from "next/navigation"
import { messages } from "@/i18n/messages"
import { getCustomPageMetadata, localizedPath } from "@/i18n/metadata"
import { getPathname, Link } from "@/i18n/navigation"
import { routing } from "@/i18n/routing"
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"
import { hasLocale } from "next-intl"
import { setRequestLocale } from "next-intl/server"
import type { SoftwareSourceCode, WithContext } from "schema-dts"

import { JSON_LD_ID } from "@/config/json-ld"
import { blockCategories } from "@/config/registry"
import { LICENSE, SITE_INFO, SOURCE_CODE_GITHUB_URL } from "@/config/site"
import { getAllBlockStaticParams } from "@/lib/blocks"
import { jsonLdBreadcrumbList, JsonLdScript } from "@/lib/json-ld"
import { getRegistryItem } from "@/lib/registry"
import { absoluteUrl } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { CarbonAds } from "@/components/carbon-ads"
import { BlockDisplay } from "@/app/(preview)/components/block-display"
import { getPublicBlocks } from "@/features/content/registry-content"
import { DocKeyboardShortcuts } from "@/features/doc/components/doc-keyboard-shortcuts"
import { DocShareMenu } from "@/features/doc/components/doc-share-menu"

export const revalidate = false
export const dynamic = "force-static"
export const dynamicParams = false

const getCachedStaticParams = cache(getAllBlockStaticParams)

export async function generateStaticParams() {
  const blocks = await getCachedStaticParams()

  return routing.locales.flatMap((locale) =>
    blocks.map((block) => ({
      locale,
      category: block.category,
      name: block.name,
    }))
  )
}

const getCachedRegistryItem = cache(async (name: string) => {
  return await getRegistryItem(name)
})

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/blocks/[category]/[name]">): Promise<Metadata> {
  const { category, locale, name } = await params
  if (!hasLocale(routing.locales, locale)) return {}

  const item = await getCachedRegistryItem(name)

  if (!item) {
    return {}
  }

  const copy = messages[locale].blocks
  const itemCopy = copy.items[item.name as keyof typeof copy.items] ?? item
  const publicBlocks = await getPublicBlocks(locale)
  const override = publicBlocks.find((block) => block.name === item.name)
  if (!override) {
    return {}
  }
  const title = override?.title ?? itemCopy.title
  const description = override?.description ?? itemCopy.description

  return getCustomPageMetadata(
    locale,
    `/blocks/${category}/${item.name}`,
    {
      title,
      description,
    },
    "article"
  )
}

function getSoftwareSourceCodeJsonLd(
  category: string,
  item: { name: string; description?: string; meta?: { createdAt?: string } },
  title: string,
  description: string,
  locale: "zh" | "en"
): WithContext<SoftwareSourceCode> {
  const blockUrl = localizedPath(locale, `/blocks/${category}/${item.name}`)
  const blocksUrl = localizedPath(locale, "/blocks")

  return {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    "@id": absoluteUrl(blockUrl),
    name: title,
    description,
    image: `${SITE_INFO.url}${localizedPath(
      locale,
      `/og/simple?title=${encodeURIComponent(item.name)}&description=${encodeURIComponent(description)}`
    )}`,
    url: `${SITE_INFO.url}${blockUrl}`,
    inLanguage: locale === "zh" ? "zh-CN" : "en",
    datePublished: item.meta?.createdAt
      ? new Date(item.meta.createdAt).toISOString()
      : undefined,
    codeRepository: SOURCE_CODE_GITHUB_URL,
    programmingLanguage: [{ "@type": "ComputerLanguage", name: "TypeScript" }],
    runtimePlatform: "React 19",
    codeSampleType: "full (compile ready) solution",
    keywords: ["react", "shadcn", "block"],
    license: LICENSE.url,
    author: { "@id": JSON_LD_ID.person },
    isPartOf: {
      "@type": "CollectionPage",
      "@id": `${SITE_INFO.url}${blocksUrl}`,
      name: messages[locale].blocks.page.title,
      url: `${SITE_INFO.url}${blocksUrl}`,
    },
  }
}

export default async function BlockViewPage({
  params,
}: PageProps<"/[locale]/blocks/[category]/[name]">) {
  const { category, locale: requestedLocale, name } = await params

  if (!hasLocale(routing.locales, requestedLocale)) {
    notFound()
  }

  const locale = requestedLocale

  setRequestLocale(locale)

  const blocks = await getCachedStaticParams()

  const { previous, next } = findNeighbour(
    blocks.map((block) => `${block.category}/${block.name}`),
    `${category}/${name}`
  )

  const categoryItem = blockCategories.find((c) => c.name === category)

  const item = await getCachedRegistryItem(name)
  const copy = messages[locale].blocks
  const navCopy = messages[locale].nav
  const blockCopy = copy.items[name as keyof typeof copy.items]
  const publicBlocks = item ? await getPublicBlocks(locale) : []
  const override = publicBlocks.find((block) => block.name === name)
  if (!item || !override) {
    notFound()
  }
  const blockTitle = override?.title ?? blockCopy?.title ?? item?.name ?? name
  const blockDescription =
    override?.description ?? blockCopy?.description ?? item?.description ?? ""
  const categoryTitle = categoryItem
    ? (copy.categories[categoryItem.name as keyof typeof copy.categories] ??
      categoryItem.title)
    : copy.page.title

  const viewerLabels = {
    preview: copy.ui.preview,
    code: copy.ui.code,
    mobile: copy.ui.mobile,
    tablet: copy.ui.tablet,
    desktop: copy.ui.desktop,
    openInNewTab: copy.ui.openInNewTab,
    refreshPreview: copy.ui.refreshPreview,
    theme: copy.ui.theme,
    searchTheme: copy.ui.searchTheme,
    noResults: copy.ui.noResults,
    currentTheme: copy.ui.currentTheme,
    default: copy.ui.default,
    themeGroup: copy.ui.themeGroup,
  }
  const categoryHref = getPathname({
    locale,
    href: `/blocks/${category}`,
  })
  const previousHref = previous
    ? getPathname({ locale, href: `/blocks/${previous}` })
    : null
  const nextHref = next
    ? getPathname({ locale, href: `/blocks/${next}` })
    : null

  return (
    <>
      {item && (
        <JsonLdScript
          data={getSoftwareSourceCodeJsonLd(
            category,
            item,
            blockTitle,
            blockDescription,
            locale
          )}
        />
      )}

      <JsonLdScript
        data={jsonLdBreadcrumbList([
          {
            name: navCopy.home,
            href: localizedPath(locale, "/"),
          },
          {
            name: copy.page.title,
            href: localizedPath(locale, "/blocks"),
          },
          {
            name: categoryTitle,
            href: localizedPath(locale, `/blocks/${category}`),
          },
          {
            name,
            href: localizedPath(locale, `/blocks/${category}/${name}`),
          },
        ])}
      />

      <DocKeyboardShortcuts
        previous={previous ? (`/blocks/${previous}` as Route) : null}
        next={next ? (`/blocks/${next}` as Route) : null}
      />

      <CarbonAds className="mx-2 mb-2 flex justify-center" />

      <div className="screen-line-bottom flex h-px" />

      <div className="flex items-center justify-between gap-4 p-2 pl-4">
        <Button
          className="h-7 gap-2 border-none px-0 text-muted-foreground hover:text-foreground"
          variant="link"
          size="sm"
          nativeButton={false}
          render={
            <Link href={categoryHref}>
              <ArrowLeftIcon />
              {categoryTitle}
            </Link>
          }
        />

        <div className="flex items-center gap-2">
          {previousHref && (
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    className="size-7 border-none"
                    variant="secondary"
                    size="icon-sm"
                    nativeButton={false}
                    render={
                      <Link
                        href={previousHref}
                        aria-label={copy.navigation.previous}
                      >
                        <ArrowLeftIcon />
                      </Link>
                    }
                  />
                }
              />
              <TooltipContent className="pr-2 pl-3">
                <div className="flex items-center gap-3">
                  {copy.navigation.previous}
                  <Kbd>
                    <ArrowLeftIcon />
                  </Kbd>
                </div>
              </TooltipContent>
            </Tooltip>
          )}

          {nextHref && (
            <Tooltip>
              <TooltipTrigger
                render={
                  <Button
                    className="size-7 border-none"
                    variant="secondary"
                    size="icon-sm"
                    nativeButton={false}
                    render={
                      <Link href={nextHref} aria-label={copy.navigation.next}>
                        <ArrowRightIcon />
                      </Link>
                    }
                  />
                }
              />
              <TooltipContent className="pr-2 pl-3">
                <div className="flex items-center gap-3">
                  {copy.navigation.next}
                  <Kbd>
                    <ArrowRightIcon />
                  </Kbd>
                </div>
              </TooltipContent>
            </Tooltip>
          )}

          <DocShareMenu title={name} url={`/blocks/${category}/${name}`} />
        </div>
      </div>

      <div className="screen-line-top h-px" />

      <BlockDisplay
        name={name}
        labels={viewerLabels}
        blockDescription={blockDescription}
      />
    </>
  )
}

function findNeighbour(blocks: string[], slug: string) {
  const len = blocks.length

  for (let i = 0; i < len; ++i) {
    if (blocks[i] === slug) {
      return {
        previous: i > 0 ? blocks[i - 1] : null,
        next: i < len - 1 ? blocks[i + 1] : null,
      }
    }
  }

  return { previous: null, next: null }
}
