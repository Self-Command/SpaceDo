import type { Metadata, Route } from "next"
import { notFound } from "next/navigation"
import { getLanguageAlternates, localizedPath } from "@/i18n/metadata"
import { Link } from "@/i18n/navigation"
import { routing } from "@/i18n/routing"
import { getTableOfContents } from "fumadocs-core/content/toc"
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"
import { hasLocale } from "next-intl"
import { getTranslations } from "next-intl/server"
import type { SoftwareSourceCode, WithContext } from "schema-dts"

import { JSON_LD_ID } from "@/config/json-ld"
import { LICENSE, SOURCE_CODE_GITHUB_URL, X_HANDLE } from "@/config/site"
import { jsonLdBreadcrumbList, JsonLdScript } from "@/lib/json-ld"
import { absoluteUrl } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Prose } from "@/components/ui/typography"
import { CarbonAds } from "@/components/carbon-ads"
import { MDX } from "@/components/mdx"
import { TOCInline } from "@/components/toc-inline"
import { TOCMinimap } from "@/components/toc-minimap"
import { getPublicComponentDocs } from "@/features/content/registry-content"
import { DocFeedback } from "@/features/doc/components/doc-feedback"
import { DocKeyboardShortcuts } from "@/features/doc/components/doc-keyboard-shortcuts"
import {
  DocContentCol,
  DocRightCol,
} from "@/features/doc/components/doc-layout"
import { DocNeighbourNav } from "@/features/doc/components/doc-neighbour-nav"
import { LLMCopyButtonWithViewOptions } from "@/features/doc/components/doc-page-actions"
import { DocShareMenu } from "@/features/doc/components/doc-share-menu"
import { DocSponsorCallout } from "@/features/doc/components/doc-sponsor-callout"
import { DocSponsors } from "@/features/doc/components/doc-sponsors"
import { DocSponsorsRail } from "@/features/doc/components/doc-sponsors-rail"
import { findNeighbour, getComponentDocs } from "@/features/doc/data/documents"
import { withLicenseSection } from "@/features/doc/lib/component-license"
import type { Doc } from "@/features/doc/types/document"

export const revalidate = false
export const dynamic = "force-static"
export const dynamicParams = false

export async function generateStaticParams() {
  const slugs = new Set(
    routing.locales.flatMap((locale) =>
      getComponentDocs(locale).map((doc) => doc.slug)
    )
  )

  return [...slugs].map((slug) => ({ slug }))
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/components/[slug]">): Promise<Metadata> {
  const slug = (await params).slug
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const docs = await getPublicComponentDocs(locale)
  const doc = docs.find((item) => item.slug === slug)

  if (!doc || doc.metadata.category !== "components") {
    return notFound()
  }

  const { title, description, image, createdAt, updatedAt } = doc.metadata

  const postPath = `/components/${doc.slug}`
  const postUrl = localizedPath(locale, postPath)
  const ogImage =
    image ||
    localizedPath(
      locale,
      `/og/simple?title=${encodeURIComponent(title)}&description=${encodeURIComponent(description)}`
    )

  return {
    title,
    description,
    alternates: {
      canonical: postUrl,
      languages: getLanguageAlternates(postPath),
    },
    openGraph: {
      url: postUrl,
      type: "article",
      publishedTime: new Date(createdAt).toISOString(),
      modifiedTime: new Date(updatedAt).toISOString(),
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

function getSoftwareSourceCodeJsonLd(
  doc: Doc,
  locale: "zh" | "en",
  collectionName: string
): WithContext<SoftwareSourceCode> {
  const postPath = localizedPath(locale, `/components/${doc.slug}`)
  const collectionPath = localizedPath(locale, "/components")

  return {
    "@context": "https://schema.org",
    "@type": "SoftwareSourceCode",
    "@id": absoluteUrl(postPath),
    name: doc.metadata.title,
    description: doc.metadata.description,
    image:
      doc.metadata.image ||
      absoluteUrl(
        localizedPath(
          locale,
          `/og/simple?title=${encodeURIComponent(doc.metadata.title)}&description=${encodeURIComponent(doc.metadata.description)}`
        )
      ),
    url: absoluteUrl(postPath),
    datePublished: new Date(doc.metadata.createdAt).toISOString(),
    dateModified: new Date(doc.metadata.updatedAt).toISOString(),
    codeRepository: SOURCE_CODE_GITHUB_URL,
    programmingLanguage: [{ "@type": "ComputerLanguage", name: "TypeScript" }],
    runtimePlatform: "React 19",
    codeSampleType: "full (compile ready) solution",
    keywords: ["react", "shadcn", "component"],
    license: LICENSE.url,
    author: { "@id": JSON_LD_ID.person },
    isPartOf: {
      "@type": "CollectionPage",
      "@id": absoluteUrl(collectionPath),
      name: collectionName,
      url: absoluteUrl(collectionPath),
    },
  }
}

export default async function Page({
  params,
}: PageProps<"/[locale]/components/[slug]">) {
  const slug = (await params).slug
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const t = await getTranslations("a11y")
  const uiT = await getTranslations("componentsUi")
  const docs = await getPublicComponentDocs(locale)
  const doc = docs.find((item) => item.slug === slug)

  if (!doc) {
    notFound()
  }

  if (doc.metadata.category !== "components") {
    notFound()
  }

  const content = withLicenseSection(doc.content)
  const toc = getTableOfContents(content)

  const allDocs = docs.slice().sort((a, b) =>
    a.metadata.title.localeCompare(b.metadata.title, locale, {
      sensitivity: "base",
    })
  )
  const { previous, next } = findNeighbour(allDocs, slug)

  return (
    <>
      <DocContentCol>
        <JsonLdScript
          data={getSoftwareSourceCodeJsonLd(doc, locale, uiT("page.title"))}
        />

        <JsonLdScript
          data={jsonLdBreadcrumbList([
            {
              name: uiT("common.home"),
              href: localizedPath(locale, "/"),
            },
            {
              name: uiT("page.title"),
              href: localizedPath(locale, "/components"),
            },
            {
              name: doc.metadata.title,
              href: localizedPath(locale, `/components/${slug}`),
            },
          ])}
        />

        <DocKeyboardShortcuts
          previous={previous ? (`/components/${previous.slug}` as Route) : null}
          next={next ? (`/components/${next.slug}` as Route) : null}
        />

        <div className="screen-dashed-line-bottom after:opacity-80">
          <div className="screen-line-bottom h-px overflow-x-clip" />
        </div>

        <div className="flex items-center justify-between p-2 pl-4">
          <Button
            className="h-7 gap-2 border-none px-0 tracking-wider text-muted-foreground hover:text-foreground hover:no-underline"
            variant="link"
            size="sm"
            nativeButton={false}
            render={
              <Link href="/components">
                <ArrowLeftIcon />
                Components
              </Link>
            }
          />

          <div className="flex items-center gap-2">
            <LLMCopyButtonWithViewOptions
              markdownUrl={`/components/${doc.slug}.md`}
              isComponent
            />

            <DocShareMenu
              title={doc.metadata.title}
              url={`/components/${doc.slug}`}
            />

            {previous && (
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
                          href={`/components/${previous.slug}`}
                          aria-label={t("previousComponent")}
                        >
                          <ArrowLeftIcon />
                        </Link>
                      }
                    />
                  }
                />
                <TooltipContent className="pr-2 pl-3">
                  <div className="flex items-center gap-3">
                    {t("previousComponent")}
                    <Kbd>
                      <ArrowLeftIcon />
                    </Kbd>
                  </div>
                </TooltipContent>
              </Tooltip>
            )}

            {next && (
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
                          href={`/components/${next.slug}`}
                          aria-label={t("nextComponent")}
                        >
                          <ArrowRightIcon />
                        </Link>
                      }
                    />
                  }
                />
                <TooltipContent className="pr-2 pl-3">
                  <div className="flex items-center gap-3">
                    {t("nextComponent")}
                    <Kbd>
                      <ArrowRightIcon />
                    </Kbd>
                  </div>
                </TooltipContent>
              </Tooltip>
            )}
          </div>
        </div>

        <div className="screen-dashed-line-top screen-dashed-line-bottom before:opacity-80 after:opacity-80">
          <div className="screen-line-top screen-line-bottom overflow-x-clip py-px">
            <div className="h-4" />
          </div>
        </div>

        <div className="screen-dashed-line-bottom after:opacity-80">
          <h1
            data-slot="doc-title"
            className="screen-line-bottom overflow-x-clip px-4 text-4xl font-medium tracking-tight text-balance"
          >
            {doc.metadata.title}
          </h1>
        </div>

        <Prose className="px-(--page-padding) pt-8 [--page-padding:--spacing(4)]">
          <p className="text-muted-foreground">{doc.metadata.description}</p>

          {doc.metadata.ads !== false && (
            <CarbonAds className="not-prose my-[1.25em] flex justify-center" />
          )}

          <TOCInline className="lg:hidden" items={toc} />

          <div>
            <MDX code={content} />
          </div>

          <DocSponsorCallout className="mb-4" slug={doc.slug} />
        </Prose>

        <DocFeedback category="components" slug={doc.slug} />

        <DocSponsors />

        <DocNeighbourNav previous={previous} next={next} />

        <div className="screen-dashed-line-top before:opacity-80">
          <div className="screen-line-top h-4 overflow-x-clip" />
        </div>
      </DocContentCol>

      <DocRightCol className="flex flex-col pb-3.75">
        {/* Ends the Minimap's sticky range above the rail. */}
        <div className="flex-1">
          <div className="sticky top-[calc(var(--doc-cols-top,0)+(--spacing(3)))] translate-x-2 opacity-0 in-data-doc-cols-ready:opacity-100">
            <TOCMinimap items={toc} />
          </div>
        </div>

        <DocSponsorsRail />
      </DocRightCol>
    </>
  )
}
