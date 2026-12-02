import type { Metadata, Route } from "next"
import Link from "next/link"
import { localizedPath } from "@/i18n/path"
import { addQueryParams } from "@/utils/url"
import { Grip, LayoutDashboard } from "lucide-react"
import { getLocale, getTranslations } from "next-intl/server"
import type { CollectionPage, WithContext } from "schema-dts"

import { AD_PLACEMENTS, CARBON_ADS } from "@/config/ads"
import { getWebsiteJsonLdId } from "@/config/json-ld"
import { registryConfig } from "@/config/registry"
import { UTM_PARAMS, X_HANDLE } from "@/config/site"
import { jsonLdBreadcrumbList, JsonLdScript } from "@/lib/json-ld"
import { absoluteUrl } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { CarbonAds } from "@/components/carbon-ads"
import { TrustedRegistryIcon } from "@/components/icons"
import {
  PageHeading,
  PageHeadingTagline,
  PageHeadingTitle,
} from "@/components/page-heading"
import { RegistryCommandAnimated } from "@/components/registry-command-animated"
import { RegistryHealth } from "@/components/registry-health"
import { getPublicComponentDocs } from "@/features/content/registry-content"
import type { Doc } from "@/features/doc/types/document"

import { ComponentBenefits } from "./component-benefits"
import {
  ComponentItem,
  ComponentItemDot,
  ComponentItemTitle,
} from "./component-item"

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const t = await getTranslations("componentsUi.page")
  const title = t("title")
  const description = t("description")
  const path = localizedPath(locale, "/components")
  const ogImage = localizedPath(
    locale,
    `/og/simple?title=${encodeURIComponent(title)}&description=${encodeURIComponent(description)}`
  )

  return {
    title,
    description,
    alternates: {
      canonical: path,
    },
    openGraph: {
      url: path,
      type: "website",
      images: {
        url: ogImage,
        width: 1200,
        height: 630,
        alt: title,
      },
    },
    twitter: {
      card: "summary_large_image",
      site: X_HANDLE,
      creator: X_HANDLE,
      images: [ogImage],
    },
  }
}

function getCollectionPageJsonLd(
  docs: { name: string; slug: string }[],
  copy: { name: string; description: string },
  locale: "zh" | "en"
): WithContext<CollectionPage> {
  const path = localizedPath(locale, "/components")

  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": absoluteUrl(path),
    name: copy.name,
    description: copy.description,
    url: absoluteUrl(path),
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: docs.length,
      itemListElement: docs.map((doc, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: absoluteUrl(localizedPath(locale, `/components/${doc.slug}`)),
      })),
    },
    isPartOf: { "@id": getWebsiteJsonLdId(locale) },
  }
}

export default async function Page() {
  const locale = await getLocale()
  const t = await getTranslations("componentsUi")
  const allComponents = (await getPublicComponentDocs(locale))
    .slice()
    .sort((a, b) =>
      a.metadata.title.localeCompare(b.metadata.title, "en", {
        sensitivity: "base",
      })
    )

  const trustedRegistryUrl = addQueryParams(
    "https://ui.shadcn.com/docs/directory",
    {
      q: registryConfig.namespace,
      ...UTM_PARAMS,
    }
  )

  return (
    <>
      <JsonLdScript
        data={getCollectionPageJsonLd(
          allComponents.map((doc) => ({
            name: doc.metadata.title,
            slug: doc.slug,
          })),
          {
            name: t("page.title"),
            description: t("page.description"),
          },
          locale
        )}
      />

      <JsonLdScript
        data={jsonLdBreadcrumbList([
          {
            name: t("common.home"),
            href: localizedPath(locale, "/"),
          },
          {
            name: t("page.title"),
            href: localizedPath(locale, "/components"),
          },
        ])}
      />

      <div>
        <PageHeading>
          <PageHeadingTagline>{t("page.tagline")}</PageHeadingTagline>
          <PageHeadingTitle>{t("page.description")}</PageHeadingTitle>
        </PageHeading>

        <div className="h-4" />

        <div className="screen-line-bottom h-px" />

        <ComponentBenefits />

        <div className="h-4" />

        <div className="screen-line-top screen-line-bottom">
          <RegistryCommandAnimated />
        </div>

        <div className="h-4" />

        <div className="screen-line-bottom h-px" />

        <div className="flex items-center gap-1.5 p-1.5 pl-4">
          <h2 className="flex-1 text-sm/none font-medium tracking-wider text-muted-foreground">
            {t("page.count", { count: allComponents.length })}
          </h2>

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  className="size-7"
                  variant="outline"
                  size="icon-sm"
                  aria-label={t("common.list")}
                >
                  <Grip />
                </Button>
              }
            />
            <TooltipContent>
              <p>{t("common.list")}</p>
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  className="size-7 border-none text-muted-foreground"
                  variant="ghost"
                  size="icon-sm"
                  nativeButton={false}
                  render={<Link href="/components/showcase" />}
                  aria-label={t("common.showcase")}
                >
                  <LayoutDashboard />
                </Button>
              }
            />
            <TooltipContent>
              <p>{t("common.showcase")}</p>
            </TooltipContent>
          </Tooltip>
        </div>

        <div className="screen-line-bottom h-px" />

        <ComponentList
          items={allComponents}
          showAds={AD_PLACEMENTS.components}
        />

        <div className="screen-line-top flex flex-wrap justify-center gap-2 p-4 before:-top-px">
          <a
            className="flex h-7 items-center gap-1 rounded-full border border-transparent bg-primary bg-clip-padding pr-2.5 pl-2 text-sm font-medium whitespace-nowrap text-primary-foreground select-none [&>svg]:pointer-events-none [&>svg]:size-4 [&>svg]:shrink-0"
            href={trustedRegistryUrl}
            target="_blank"
            rel="noopener"
          >
            <TrustedRegistryIcon />
            {t("common.trustedRegistry")}
          </a>

          <RegistryHealth />
        </div>

        <div className="screen-line-bottom h-px" />

        <div className="h-4" />
      </div>
    </>
  )
}

function ComponentList({
  items,
  showNew = true,
  showAds = false,
}: {
  items: Doc[]
  showNew?: boolean
  showAds?: boolean
}) {
  return (
    <div className="relative overflow-x-clip">
      <div className="pointer-events-none absolute inset-0 -z-1 grid grid-cols-1 max-sm:hidden sm:grid-cols-2 md:grid-cols-3">
        <div className="border-r border-line" />
        <div className="border-r border-line max-md:hidden" />
      </div>

      <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
        {showAds && CARBON_ADS && (
          <li className="screen-line-bottom flex justify-center bg-background dot-grid p-2 after:z-0 empty:hidden max-md:col-span-full md:col-start-3 md:row-span-5 md:row-start-1">
            <CarbonAds />
          </li>
        )}

        {items.map((c) => (
          <li key={c.slug} className="screen-line-bottom">
            <ComponentItem href={`/components/${c.slug}` as Route}>
              <ComponentItemTitle as="h3">
                {c.metadata.title}
              </ComponentItemTitle>
              {showNew && (c.metadata.new || c.metadata.updated) && (
                <ComponentItemDot type={c.metadata.new ? "new" : "updated"} />
              )}
            </ComponentItem>
          </li>
        ))}
      </ul>
    </div>
  )
}
