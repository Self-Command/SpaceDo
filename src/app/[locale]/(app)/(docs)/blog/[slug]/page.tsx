import type { Metadata, Route } from "next"
import Image from "next/image"
import { notFound } from "next/navigation"
import { getLanguageAlternates, localizedPath } from "@/i18n/metadata"
import { Link } from "@/i18n/navigation"
import { routing } from "@/i18n/routing"
import { getTableOfContents } from "fumadocs-core/content/toc"
import { ArrowLeftIcon, ArrowRightIcon } from "lucide-react"
import { hasLocale } from "next-intl"
import { getTranslations } from "next-intl/server"
import type { BlogPosting as PageSchema, WithContext } from "schema-dts"

import { imageFitStyle } from "@/config/image-fit"
import { JSON_LD_ID } from "@/config/json-ld"
import { X_HANDLE } from "@/config/site"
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
import {
  getPublicBlogPost,
  getPublicBlogPosts,
  getPublicPageText,
} from "@/features/content/public-content"
import { DocKeyboardShortcuts } from "@/features/doc/components/doc-keyboard-shortcuts"
import {
  DocContainer,
  DocContentCol,
  DocGrid,
  DocLeftCol,
  DocRightCol,
} from "@/features/doc/components/doc-layout"
import { LLMCopyButtonWithViewOptions } from "@/features/doc/components/doc-page-actions"
import { DocPageRoot } from "@/features/doc/components/doc-page-root"
import { DocShareMenu } from "@/features/doc/components/doc-share-menu"
import { findNeighbour } from "@/features/doc/data/documents"
import type { Doc } from "@/features/doc/types/document"
import { formatPostDate } from "@/features/page-text/data/queries"

export const revalidate = 300
export const dynamicParams = true

export async function generateStaticParams() {
  const posts = await Promise.all(
    routing.locales.map((locale) => getPublicBlogPosts(locale))
  )
  const slugs = new Set(posts.flat().map((doc) => doc.slug))

  return [...slugs].map((slug) => ({ slug }))
}

export async function generateMetadata({
  params,
}: PageProps<"/[locale]/blog/[slug]">): Promise<Metadata> {
  const slug = (await params).slug
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const doc = await getPublicBlogPost(locale, slug)

  if (!doc) {
    return notFound()
  }

  const { title, description, image, createdAt, updatedAt } = doc.metadata
  const pageText = await getPublicPageText("blogPost", locale, {
    postTitle: title,
    postSummary: description,
    postDate: formatPostDate(createdAt, locale),
  })
  const seoTitle = pageText?.title || title
  const seoDescription = pageText?.description || description

  const postPath = `/blog/${doc.slug}`
  const postUrl = localizedPath(locale, postPath)
  const coverWidth = doc.metadata.coverWidth || 1200
  const coverHeight = doc.metadata.coverHeight || 630
  const ogImage =
    image ||
    localizedPath(
      locale,
      `/og/simple?title=${encodeURIComponent(seoTitle)}&description=${encodeURIComponent(seoDescription)}`
    )

  return {
    title: seoTitle,
    description: seoDescription,
    alternates: {
      canonical: postUrl,
      languages: getLanguageAlternates(postPath),
    },
    openGraph: {
      url: postUrl,
      type: "article",
      title: seoTitle,
      description: seoDescription,
      publishedTime: new Date(createdAt).toISOString(),
      modifiedTime: new Date(updatedAt).toISOString(),
      images: {
        url: ogImage,
        width: coverWidth,
        height: coverHeight,
        alt: seoTitle,
      },
    },
    twitter: {
      card: "summary_large_image",
      site: X_HANDLE,
      creator: X_HANDLE,
      title: seoTitle,
      description: seoDescription,
      images: [ogImage],
    },
  }
}

function getLocalizedPageJsonLd(
  doc: Doc,
  locale: "zh" | "en",
  blogName: string
): WithContext<PageSchema> {
  const postUrl = localizedPath(locale, `/blog/${doc.slug}`)
  const blogUrl = localizedPath(locale, "/blog")

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    "@id": absoluteUrl(postUrl),
    headline: doc.metadata.title,
    description: doc.metadata.description,
    image:
      doc.metadata.image ||
      absoluteUrl(
        localizedPath(
          locale,
          `/og/simple?title=${encodeURIComponent(doc.metadata.title)}&description=${encodeURIComponent(doc.metadata.description)}`
        )
      ),
    url: absoluteUrl(postUrl),
    inLanguage: locale === "zh" ? "zh-CN" : "en",
    datePublished: new Date(doc.metadata.createdAt).toISOString(),
    dateModified: new Date(doc.metadata.updatedAt).toISOString(),
    author: { "@id": JSON_LD_ID.person },
    mainEntityOfPage: absoluteUrl(postUrl),
    isPartOf: {
      "@type": "Blog",
      "@id": absoluteUrl(blogUrl),
      name: blogName,
      url: absoluteUrl(blogUrl),
    },
  }
}

export default async function Page({
  params,
}: PageProps<"/[locale]/blog/[slug]">) {
  const slug = (await params).slug
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const t = await getTranslations("a11y")
  const navT = await getTranslations("nav")
  const doc = await getPublicBlogPost(locale, slug)

  if (!doc) {
    notFound()
  }

  const toc = getTableOfContents(doc.content)

  const allDocs = await getPublicBlogPosts(locale)
  const { previous, next } = findNeighbour(allDocs, slug)
  const coverWidth = doc.metadata.coverWidth || 1200
  const coverHeight = doc.metadata.coverHeight || 630

  return (
    <>
      <JsonLdScript data={getLocalizedPageJsonLd(doc, locale, navT("blog"))} />

      <JsonLdScript
        data={jsonLdBreadcrumbList([
          {
            name: t("homeLink"),
            href: localizedPath(locale, "/"),
          },
          {
            name: navT("blog"),
            href: localizedPath(locale, "/blog"),
          },
          {
            name: doc.metadata.title,
            href: localizedPath(locale, `/blog/${slug}`),
          },
        ])}
      />

      <DocKeyboardShortcuts
        previous={previous ? (`/blog/${previous.slug}` as Route) : null}
        next={next ? (`/blog/${next.slug}` as Route) : null}
      />

      <DocPageRoot>
        <DocContainer>
          <div className="screen-line-bottom h-px" />

          <div className="flex items-center justify-between p-2 pl-4">
            <Button
              className="h-7 gap-2 border-none px-0 tracking-wider text-muted-foreground hover:text-foreground hover:no-underline"
              variant="link"
              size="sm"
              nativeButton={false}
              render={
                <Link href="/blog">
                  <ArrowLeftIcon />
                  {navT("blog")}
                </Link>
              }
            />

            <div className="flex items-center gap-2">
              <LLMCopyButtonWithViewOptions
                markdownUrl={`/blog/${doc.slug}.md`}
              />

              <DocShareMenu
                title={doc.metadata.title}
                url={`/blog/${doc.slug}`}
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
                            href={`/blog/${previous.slug}`}
                            aria-label={t("previousPost")}
                          >
                            <ArrowLeftIcon />
                          </Link>
                        }
                      />
                    }
                  />
                  <TooltipContent className="pr-2 pl-3">
                    <div className="flex items-center gap-3">
                      {t("previousPost")}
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
                            href={`/blog/${next.slug}`}
                            aria-label={t("nextPost")}
                          >
                            <ArrowRightIcon />
                          </Link>
                        }
                      />
                    }
                  />
                  <TooltipContent className="pr-2 pl-3">
                    <div className="flex items-center gap-3">
                      {t("nextPost")}
                      <Kbd>
                        <ArrowRightIcon />
                      </Kbd>
                    </div>
                  </TooltipContent>
                </Tooltip>
              )}
            </div>
          </div>

          <div className="screen-line-top screen-line-bottom py-px">
            <div className="h-4" />
          </div>

          <h1
            data-slot="doc-title"
            className="screen-line-bottom px-4 text-4xl font-medium tracking-tight text-balance"
          >
            {doc.metadata.title}
          </h1>
        </DocContainer>

        <DocGrid>
          <DocLeftCol />

          <DocContentCol>
            <Prose className="px-(--page-padding) pt-8 [--page-padding:--spacing(4)]">
              <p className="text-muted-foreground">
                {doc.metadata.description}
              </p>

              {doc.metadata.image && (
                <div
                  className="not-prose relative my-[1.5em] max-h-[70svh] w-full overflow-hidden rounded-xl bg-muted"
                  style={{ aspectRatio: `${coverWidth} / ${coverHeight}` }}
                >
                  <Image
                    className="size-full"
                    style={imageFitStyle("blogHero")}
                    src={doc.metadata.image}
                    alt={doc.metadata.title}
                    width={coverWidth}
                    height={coverHeight}
                    sizes="(max-width: 768px) 100vw, 768px"
                    loading="eager"
                    unoptimized
                  />
                </div>
              )}

              {doc.metadata.ads !== false && (
                <CarbonAds className="not-prose my-[1.25em] flex justify-center" />
              )}

              <TOCInline className="lg:hidden" items={toc} />

              <div>
                <MDX code={doc.content} />
              </div>
            </Prose>

            <div className="screen-line-top h-4" />
          </DocContentCol>

          <DocRightCol>
            <div className="sticky top-[calc(var(--doc-cols-top,0)+(--spacing(3)))] translate-x-2 opacity-0 in-data-doc-cols-ready:opacity-100">
              <TOCMinimap items={toc} />
            </div>
          </DocRightCol>
        </DocGrid>
      </DocPageRoot>
    </>
  )
}
