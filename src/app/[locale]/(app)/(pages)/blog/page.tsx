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
import type { Blog, WithContext } from "schema-dts"

import { getWebsiteJsonLdId } from "@/config/json-ld"
import { SITE_INFO } from "@/config/site"
import { jsonLdBreadcrumbList, JsonLdScript } from "@/lib/json-ld"
import {
  PageHeading,
  PageHeadingTagline,
  PageHeadingTitle,
} from "@/components/page-heading"
import { PostList } from "@/features/blog/components/post-list"
import { PostListWithSearch } from "@/features/blog/components/post-list-with-search"
import { PostSearchInput } from "@/features/blog/components/post-search-input"
import {
  getPublicBlogPosts,
  getPublicPageText,
} from "@/features/content/public-content"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const pageText = await getPublicPageText("blog", locale)
  if (pageText) {
    return getCustomPageMetadata(locale, "/blog", {
      title: pageText.title,
      description: pageText.description,
    })
  }
  return getPageMetadata(locale, "/blog", "blog")
}

function getBlogJsonLd(
  posts: { slug: string; metadata: { title: string; createdAt: string } }[],
  copy: { description: string; title: string },
  locale: "zh" | "en"
): WithContext<Blog> {
  const blogUrl = `${SITE_INFO.url}${localizedPath(locale, "/blog")}`

  return {
    "@context": "https://schema.org",
    "@type": "Blog",
    "@id": blogUrl,
    name: copy.title,
    description: copy.description,
    url: blogUrl,
    inLanguage: locale === "zh" ? "zh-CN" : "en",
    isPartOf: { "@id": getWebsiteJsonLdId(locale) },
    blogPost: posts.map((post) => ({
      "@type": "BlogPosting",
      "@id": `${SITE_INFO.url}${localizedPath(locale, `/blog/${post.slug}`)}`,
      headline: post.metadata.title,
      url: `${SITE_INFO.url}${localizedPath(locale, `/blog/${post.slug}`)}`,
      datePublished: new Date(post.metadata.createdAt).toISOString(),
    })),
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
  const t = await getTranslations("blog")
  const nav = await getTranslations("nav")
  const allPosts = await getPublicBlogPosts(locale)
  const pageText = await getPublicPageText("blog", locale)
  const copy = getMetadataCopy(locale, "blog")

  return (
    <>
      <JsonLdScript data={getBlogJsonLd(allPosts, copy, locale)} />

      <JsonLdScript
        data={jsonLdBreadcrumbList([
          {
            name: nav("home"),
            href: localizedPath(locale, "/"),
          },
          {
            name: nav("blog"),
            href: localizedPath(locale, "/blog"),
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
        </PageHeading>

        <div className="h-4" />

        <div className="screen-line-top screen-line-bottom -mx-px p-2">
          <Suspense
            fallback={
              <div className="flex h-9 w-full rounded-lg border border-input dark:bg-input/30" />
            }
          >
            <PostSearchInput />
          </Suspense>
        </div>

        <Suspense fallback={<PostList posts={allPosts} />}>
          <PostListWithSearch posts={allPosts} />
        </Suspense>

        <div className="h-4" />
      </div>
    </>
  )
}
