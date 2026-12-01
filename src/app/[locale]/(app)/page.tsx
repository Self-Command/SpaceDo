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
import { FEATURES } from "@/config/features"
import { JSON_LD_ID } from "@/config/json-ld"
import { JsonLdScript } from "@/lib/json-ld"
import { absoluteUrl, cn } from "@/lib/utils"
import { FloatingCarbonAds } from "@/components/floating-carbon-ads"
import {
  getPublicBlogPosts,
  getPublicContentSnapshot,
  getPublicPageText,
  isHomeSectionVisible,
} from "@/features/content/public-content"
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
import { NUMBERS } from "@/features/portfolio/data/numbers"
import { RECOGNITION } from "@/features/portfolio/data/recognition"
import {
  TESTIMONIALS_1,
  TESTIMONIALS_2,
} from "@/features/portfolio/data/testimonials"
import type { User } from "@/features/portfolio/types/user"
import { INDIVIDUAL_SPONSORS, SPONSORS } from "@/features/sponsor/data"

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
  const hasTestimonials = TESTIMONIALS_1.length + TESTIMONIALS_2.length > 0
  const hasNumbers = Object.values(NUMBERS).some(
    (value) => typeof value === "number" && value > 0
  )
  const hasSponsors = SPONSORS.length + INDIVIDUAL_SPONSORS.length > 0
  const [content, blogPosts] = await Promise.all([
    getPublicContentSnapshot(locale),
    getPublicBlogPosts(locale),
  ])
  const hasBlogPosts = blogPosts.length > 0
  const sections = content.homeSections

  return (
    <>
      <JsonLdScript data={getProfilePageJsonLd(locale, content.profile)} />
      {CARBON_ADS && AD_PLACEMENTS.home && <FloatingCarbonAds />}

      <div className="[--separator-height:--spacing(8)] **:data-[slot=panel]:scroll-mt-[calc(var(--header-height)+var(--separator-height))]">
        <div className="mx-auto md:max-w-3xl">
          <FrameWidthDimension />
          <ProfileHeader profile={content.profile} />
          <Separator>
            <SeparatorHeightDimension className="hidden lg:block" height={32} />
          </Separator>

          <Overview profile={content.profile} />
          <SocialLinks links={content.socialLinks} />
          <GitHubContributions />
          <Separator />

          {isHomeSectionVisible(sections, "hello") && <Hello />}
          {FEATURES.sponsors && hasSponsors && <SponsorsCarousel />}
          {hasTestimonials && <Testimonials />}
          {hasNumbers && <Numbers />}
          <Separator />

          {FEATURES.components && (
            <>
              <Components />
              <Separator />
            </>
          )}

          {FEATURES.blocks && (
            <>
              <Blocks locale={locale} />
              <Separator />
            </>
          )}

          {FEATURES.blog &&
            hasBlogPosts &&
            isHomeSectionVisible(sections, "blog") && (
              <>
                <Blog posts={blogPosts} />
                <Separator />
              </>
            )}

          {content.techStack.length > 0 &&
            isHomeSectionVisible(sections, "stack") && (
              <>
                <TechStack items={content.techStack} />
                <Separator />
              </>
            )}

          {content.experiences.length > 0 &&
            isHomeSectionVisible(sections, "experience") && (
              <>
                <Experiences experiences={content.experiences} />
                <Separator />
              </>
            )}

          {content.education.length > 0 &&
            isHomeSectionVisible(sections, "education") && (
              <>
                <Education items={content.education} />
                <Separator />
              </>
            )}

          {content.projects.length > 0 &&
            isHomeSectionVisible(sections, "projects") && (
              <>
                <Projects projects={content.projects} />
                <Separator />
              </>
            )}

          {RECOGNITION.length > 0 && (
            <>
              <Recognition />
              <Separator />
            </>
          )}

          {FEATURES.sponsors && hasSponsors && <Sponsors />}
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
