import type { Metadata } from "next"
import type { ProfilePage, WithContext } from "schema-dts"

import { AD_PLACEMENTS, CARBON_ADS } from "@/config/ads"
import { FEATURES } from "@/config/features"
import { JSON_LD_ID } from "@/config/json-ld"
import { SITE_INFO, SITE_OPEN_GRAPH } from "@/config/site"
import { JsonLdScript } from "@/lib/json-ld"
import { absoluteUrl, cn } from "@/lib/utils"
import { FloatingCarbonAds } from "@/components/floating-carbon-ads"
import { getBlogPosts } from "@/features/doc/data/documents"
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
import { EDUCATION } from "@/features/portfolio/data/education"
import { EXPERIENCES } from "@/features/portfolio/data/experiences"
import { NUMBERS } from "@/features/portfolio/data/numbers"
import { PROJECTS } from "@/features/portfolio/data/projects"
import { RECOGNITION } from "@/features/portfolio/data/recognition"
import { TECH_STACK } from "@/features/portfolio/data/tech-stack"
import {
  TESTIMONIALS_1,
  TESTIMONIALS_2,
} from "@/features/portfolio/data/testimonials"
import { USER } from "@/features/portfolio/data/user"
import { INDIVIDUAL_SPONSORS, SPONSORS } from "@/features/sponsor/data"

export const metadata: Metadata = {
  alternates: {
    canonical: "/",
  },
  openGraph: {
    ...SITE_OPEN_GRAPH,
    ...(SITE_INFO.ogVideo
      ? {
          videos: [
            {
              url: SITE_INFO.ogVideo,
              type: "video/mp4",
              width: 1920,
              height: 1080,
            },
          ],
        }
      : {}),
  },
}

export default function HomePage() {
  // Sections render only when they have content, so an empty data file removes
  // the whole block instead of leaving a heading with nothing under it.
  const hasTestimonials = TESTIMONIALS_1.length + TESTIMONIALS_2.length > 0
  const hasNumbers = Object.values(NUMBERS).some(
    (value) => typeof value === "number" && value > 0
  )
  const hasSponsors = SPONSORS.length + INDIVIDUAL_SPONSORS.length > 0
  const hasBlogPosts = getBlogPosts().length > 0

  return (
    <>
      <JsonLdScript data={getProfilePageJsonLd()} />
      {CARBON_ADS && AD_PLACEMENTS.home && <FloatingCarbonAds />}

      <div className="[--separator-height:--spacing(8)] **:data-[slot=panel]:scroll-mt-[calc(var(--header-height)+var(--separator-height))]">
        <div className="mx-auto md:max-w-3xl">
          <FrameWidthDimension />
          <ProfileHeader />
          <Separator>
            <SeparatorHeightDimension className="hidden lg:block" height={32} />
          </Separator>

          <Overview />
          <SocialLinks />
          <GitHubContributions />
          <Separator />

          <Hello />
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
              <Blocks />
              <Separator />
            </>
          )}

          {FEATURES.blog && hasBlogPosts && (
            <>
              <Blog />
              <Separator />
            </>
          )}

          {TECH_STACK.length > 0 && (
            <>
              <TechStack />
              <Separator />
            </>
          )}

          {EXPERIENCES.length > 0 && (
            <>
              <Experiences />
              <Separator />
            </>
          )}

          {EDUCATION.length > 0 && (
            <>
              <Education />
              <Separator />
            </>
          )}

          {PROJECTS.length > 0 && (
            <>
              <Projects />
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

function getProfilePageJsonLd(): WithContext<ProfilePage> {
  return {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": absoluteUrl("/"),
    dateCreated: new Date(USER.dateCreated).toISOString(),
    dateModified: new Date().toISOString(),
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
