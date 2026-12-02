import { Fragment } from "react"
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
import { setRequestLocale } from "next-intl/server"
import type { ProfilePage, WithContext } from "schema-dts"

import { AD_PLACEMENTS, CARBON_ADS } from "@/config/ads"
import { JSON_LD_ID } from "@/config/json-ld"
import { JsonLdScript } from "@/lib/json-ld"
import { absoluteUrl, cn } from "@/lib/utils"
import { FloatingCarbonAds } from "@/components/floating-carbon-ads"
import { getPublicMarketingContent } from "@/features/content/marketing-content"
import {
  getPublicBlogPosts,
  getPublicContentSnapshot,
  getPublicPageText,
} from "@/features/content/public-content"
import {
  getPublicFeatureFlags,
  getPublicNumbers,
  getPublicRecognition,
} from "@/features/content/site-config-content"
import { Blocks } from "@/features/portfolio/components/blocks"
import { Blog } from "@/features/portfolio/components/blog"
import { Components } from "@/features/portfolio/components/components"
import { Education } from "@/features/portfolio/components/education"
import { Experiences } from "@/features/portfolio/components/experiences"
import { FrameWidthDimension } from "@/features/portfolio/components/frame-width-dimension"
import { GitHubContributions } from "@/features/portfolio/components/github-contributions"
import { Hello } from "@/features/portfolio/components/hello"
import { Numbers } from "@/features/portfolio/components/numbers"
import { Overview } from "@/features/portfolio/components/overview"
import { ProfileHeader } from "@/features/portfolio/components/profile-header"
import { Projects } from "@/features/portfolio/components/projects"
import { Recognition } from "@/features/portfolio/components/recognition"
import { SeparatorHeightDimension } from "@/features/portfolio/components/separator-height-dimension"
import { SocialLinks } from "@/features/portfolio/components/social-links"
import { Sponsors } from "@/features/portfolio/components/sponsors"
import { SponsorsCarousel } from "@/features/portfolio/components/sponsors-carousel"
import { TechStack } from "@/features/portfolio/components/tech-stack"
import { Testimonials } from "@/features/portfolio/components/testimonials"
import {
  TESTIMONIALS_1,
  TESTIMONIALS_2,
} from "@/features/portfolio/data/testimonials"
import {
  areHomeSectionsJoined,
  resolveHomeSectionLayout,
  type HomeSectionId,
} from "@/features/portfolio/lib/home-sections"
import type { User } from "@/features/portfolio/types/user"
import { INDIVIDUAL_SPONSORS, SPONSORS } from "@/features/sponsor/data"
import type { PublicSponsor } from "@/features/sponsor/types"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const pageText = await getPublicPageText("home", locale)
  if (pageText) {
    return getCustomPageMetadata(locale, "/", {
      title: pageText.title,
      description: pageText.description,
    })
  }
  return getPageMetadata(locale, "/", "home")
}

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale: requestedLocale } = await params

  if (!hasLocale(routing.locales, requestedLocale)) {
    notFound()
  }

  const locale = requestedLocale
  setRequestLocale(locale)

  // Sections render only when they have content, so an empty data file removes
  // the whole block instead of leaving a heading with nothing under it.
  const [content, blogPosts, features, numbers, recognition, marketing] =
    await Promise.all([
      getPublicContentSnapshot(locale),
      getPublicBlogPosts(locale),
      getPublicFeatureFlags(),
      getPublicNumbers(),
      getPublicRecognition(),
      getPublicMarketingContent(locale),
    ])
  const homeTestimonials = marketing?.testimonials.map((item) => ({
    authorAvatar: item.avatarUrl || "/brand/avatar.png",
    authorName: item.authorName,
    authorTagline: item.authorTagline,
    url: item.authorUrl || `#testimonial-${item.id}`,
    quote: item.quote,
    date: item.date,
    isVerified: item.isVerified,
    isFeatured: item.isFeatured,
    order: item.sortOrder,
  }))
  const hasTestimonials = marketing
    ? (homeTestimonials?.length ?? 0) > 0
    : TESTIMONIALS_1.length + TESTIMONIALS_2.length > 0
  const hasSponsors = SPONSORS.length + INDIVIDUAL_SPONSORS.length > 0
  const homeSponsors: PublicSponsor[] =
    marketing?.sponsors
      .filter((sponsor) => sponsor.kind === "organization")
      .map((sponsor) => ({
        name: sponsor.name,
        url: sponsor.url,
        tier: sponsor.tier as PublicSponsor["tier"],
        logoUrl: sponsor.logoUrl || null,
        logoSlug: sponsor.logoSlug,
      })) ?? []
  const hasHomeSponsors = marketing ? homeSponsors.length > 0 : hasSponsors
  const hasNumbers = numbers.some((item) => item.value > 0)
  const hasRecognition = recognition.length > 0
  const hasBlogPosts = blogPosts.length > 0
  const homeSectionLayout = resolveHomeSectionLayout(content.homeSections)
  const renderHomeSection = (id: HomeSectionId): React.ReactNode => {
    switch (id) {
      case "profileHeader":
        return <ProfileHeader profile={content.profile} />
      case "overview":
        return <Overview profile={content.profile} />
      case "socialLinks":
        return <SocialLinks links={content.socialLinks} />
      case "githubContributions":
        return <GitHubContributions />
      case "hello":
        return <Hello about={content.profile.about} />
      case "sponsorsCarousel":
        return features.sponsors && hasHomeSponsors ? (
          <SponsorsCarousel sponsors={marketing ? homeSponsors : undefined} />
        ) : null
      case "testimonials":
        return hasTestimonials ? (
          <Testimonials items={marketing ? homeTestimonials : undefined} />
        ) : null
      case "numbers":
        return hasNumbers ? <Numbers items={numbers} /> : null
      case "components":
        return features.components ? <Components /> : null
      case "blocks":
        return features.blocks ? <Blocks locale={locale} /> : null
      case "blog":
        return features.blog && hasBlogPosts ? <Blog posts={blogPosts} /> : null
      case "stack":
        return content.techStack.length > 0 ? (
          <TechStack items={content.techStack} />
        ) : null
      case "experience":
        return content.experiences.length > 0 ? (
          <Experiences experiences={content.experiences} />
        ) : null
      case "education":
        return content.education.length > 0 ? (
          <Education items={content.education} />
        ) : null
      case "projects":
        return content.projects.length > 0 ? (
          <Projects projects={content.projects} />
        ) : null
      case "recognition":
        return hasRecognition ? <Recognition entries={recognition} /> : null
      case "sponsors":
        return features.sponsors && hasHomeSponsors ? (
          <Sponsors sponsors={marketing ? homeSponsors : undefined} />
        ) : null
    }
  }
  const renderedHomeSections = homeSectionLayout.flatMap((section) => {
    const sectionContent = renderHomeSection(section.id)
    return sectionContent === null
      ? []
      : [
          {
            ...section,
            content: sectionContent,
          },
        ]
  })

  return (
    <>
      <JsonLdScript data={getProfilePageJsonLd(locale, content.profile)} />
      {CARBON_ADS && AD_PLACEMENTS.home && <FloatingCarbonAds />}

      <div className="[--separator-height:--spacing(8)] **:data-[slot=panel]:scroll-mt-[calc(var(--header-height)+var(--separator-height))]">
        <div className="mx-auto md:max-w-3xl">
          <FrameWidthDimension />
          {renderedHomeSections.map((section, index) => {
            const next = renderedHomeSections[index + 1]

            return (
              <Fragment key={section.id}>
                {section.content}
                {next && !areHomeSectionsJoined(section.id, next.id) && (
                  <Separator>
                    {section.id === "profileHeader" && (
                      <SeparatorHeightDimension
                        className="hidden lg:block"
                        height={32}
                      />
                    )}
                  </Separator>
                )}
              </Fragment>
            )
          })}
        </div>
      </div>
    </>
  )
}

function getProfilePageJsonLd(
  locale: "zh" | "en",
  profile: User
): WithContext<ProfilePage> {
  const copy = getMetadataCopy(locale, "home")

  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": absoluteUrl(localizedPath(locale, "/")),
    dateCreated: new Date(profile.dateCreated).toISOString(),
    dateModified: new Date().toISOString(),
    description: copy.description,
    inLanguage: locale === "zh" ? "zh-CN" : "en",
    // Reference the Person defined in the WebSite node (rendered globally in
    // the root layout) so both blocks resolve to the same entity.
    mainEntity: { "@id": JSON_LD_ID.person },
  }
}

function Separator({ className, children }: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "stripe-divider h-(--separator-height) w-full border-x border-x-line",
        className
      )}
    >
      {children}
    </div>
  )
}
