import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getCustomPageMetadata, localizedPath } from "@/i18n/metadata"
import { routing } from "@/i18n/routing"
import { hasLocale } from "next-intl"
import { getTranslations } from "next-intl/server"

import { jsonLdBreadcrumbList, JsonLdScript } from "@/lib/json-ld"
import { cn } from "@/lib/utils"
import {
  PageHeading,
  PageHeadingDescription,
  PageHeadingTagline,
  PageHeadingTitle,
} from "@/components/page-heading"
import {
  Testimonial,
  TestimonialAuthor,
  TestimonialAuthorName,
  TestimonialAuthorTagline,
  TestimonialAvatar,
  TestimonialAvatarImg,
  TestimonialAvatarRing,
  TestimonialQuote,
} from "@/registry/components/testimonial"
import { Twemoji } from "@/registry/components/twemoji/twemoji"
import { getPublicMarketingContent } from "@/features/content/marketing-content"
import { getPageSeo } from "@/features/page-text/data/queries"
import {
  TESTIMONIALS_1,
  TESTIMONIALS_2,
} from "@/features/portfolio/data/testimonials"
import type { Testimonial as TestimonialType } from "@/features/portfolio/types/testimonials"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const copy = await getPageSeo("testimonials", locale)
  return getCustomPageMetadata(locale, "/testimonials", copy)
}

const STATIC_TESTIMONIALS = [...TESTIMONIALS_1, ...TESTIMONIALS_2].sort(
  (a, b) => Number(a.order ?? 999) - Number(b.order ?? 999)
)

export default async function TestimonialsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale: requestedLocale } = await params
  if (!hasLocale(routing.locales, requestedLocale)) notFound()
  const t = await getTranslations("testimonials")
  const nav = await getTranslations("nav")
  const marketing = await getPublicMarketingContent(requestedLocale)
  const databaseTestimonials: TestimonialType[] = marketing
    ? marketing.testimonials.map((item) => ({
        authorAvatar: item.avatarUrl || "/brand/avatar.png",
        authorName: item.authorName,
        authorTagline: item.authorTagline,
        url: item.authorUrl || "#",
        quote: item.quote,
        date: item.date,
        isVerified: item.isVerified,
        isFeatured: item.isFeatured,
        order: item.sortOrder,
      }))
    : []
  const testimonials = marketing ? databaseTestimonials : STATIC_TESTIMONIALS

  return (
    <>
      <JsonLdScript
        data={jsonLdBreadcrumbList([
          {
            name: nav("home"),
            href: localizedPath(requestedLocale, "/"),
          },
          {
            name: nav("testimonials"),
            href: localizedPath(requestedLocale, "/testimonials"),
          },
        ])}
      />

      <div className="min-h-svh">
        <PageHeading>
          <PageHeadingTagline>{t("tagline")}</PageHeadingTagline>
          <PageHeadingTitle>{t("heading")}</PageHeadingTitle>
          <PageHeadingDescription>{t("description")}</PageHeadingDescription>
        </PageHeading>

        {testimonials.length === 0 ? (
          <div className="screen-line-top screen-line-bottom mt-4 p-8 text-center">
            <p className="font-mono text-sm">{t("empty.title")}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {t("empty.description")}
            </p>
          </div>
        ) : (
          <div className="relative pt-4">
            <div className="pointer-events-none absolute inset-0 -z-1 grid grid-cols-1 gap-4 max-sm:hidden sm:grid-cols-2">
              <div className="border-r border-line" />
              <div className="border-l border-line" />
            </div>

            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {testimonials.map((item) => (
                <li
                  key={`${item.url}-${item.authorName}`}
                  className={cn(
                    "group/testimonial",
                    "max-sm:screen-line-top max-sm:screen-line-bottom",
                    "sm:nth-[2n+1]:screen-line-top sm:nth-[2n+1]:screen-line-bottom"
                  )}
                  data-cover-interactive
                >
                  <Testimonial className="relative transition-[background-color] ease-out hover:bg-accent-muted">
                    <TestimonialQuote className="font-serif text-base/snug">
                      <p>
                        <Twemoji className="cover-media">{item.quote}</Twemoji>
                      </p>
                    </TestimonialQuote>

                    <TestimonialAuthor>
                      <TestimonialAvatar>
                        <TestimonialAvatarImg
                          className="cover-media"
                          src={item.authorAvatar}
                          alt={item.authorName}
                        />
                        <TestimonialAvatarRing />
                      </TestimonialAvatar>

                      <TestimonialAuthorName>
                        <a href={item.url} target="_blank" rel="noopener">
                          <span className="absolute inset-0" aria-hidden />
                          {item.authorName}
                        </a>
                      </TestimonialAuthorName>
                      <TestimonialAuthorTagline>
                        {item.authorTagline}
                      </TestimonialAuthorTagline>
                    </TestimonialAuthor>
                  </Testimonial>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="h-4" />
      </div>
    </>
  )
}
