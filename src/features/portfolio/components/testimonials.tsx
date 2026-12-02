"use client"

import { memo, useRef } from "react"
import { useInView, usePageInView } from "motion/react"
import { useTranslations } from "next-intl"

import { cn } from "@/lib/utils"
import { useMediaQuery } from "@/hooks/use-media-query"
import type { MarqueeProps } from "@/components/marquee"
import { Marquee, MarqueeContent, MarqueeItem } from "@/components/marquee"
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
import { TestimonialSpotlight } from "@/registry/components/testimonial-spotlight"
import { Twemoji } from "@/registry/components/twemoji/twemoji"
import {
  TESTIMONIALS_1,
  TESTIMONIALS_2,
} from "@/features/portfolio/data/testimonials"
import type { Testimonial as TestimonialType } from "@/features/portfolio/types/testimonials"

import { HandwrittenArrow, HandwrittenNote } from "./handwritten-note"
import { Panel, PanelContent } from "./panel"

const ID = "testimonials"

const STATIC_TESTIMONIALS = [...TESTIMONIALS_1, ...TESTIMONIALS_2].sort(
  (a, b) => Number(a.order ?? 999) - Number(b.order ?? 999)
)

export function Testimonials({ items }: { items?: TestimonialType[] } = {}) {
  const t = useTranslations("home")
  const ref = useRef<HTMLDivElement>(null)
  const isPageInView = usePageInView()
  const isInView = useInView(ref)
  const isDesktop = useMediaQuery("(min-width: 40rem)") // sm breakpoint
  const play = isPageInView && isInView && isDesktop
  const testimonials =
    items && items.length > 0
      ? items
          .slice()
          .sort((a, b) => Number(a.order ?? 999) - Number(b.order ?? 999))
      : STATIC_TESTIMONIALS
  const testimonialsMobile = testimonials.slice(0, 9)
  const testimonialsFeatured = testimonials.filter((item) => item.isFeatured)
  const nonFeatured = testimonials.filter((item) => !item.isFeatured)
  const testimonialsRow1 = nonFeatured.filter((_, index) => index % 2 === 0)
  const testimonialsRow2 = nonFeatured.filter((_, index) => index % 2 === 1)

  return (
    <Panel ref={ref} id={ID} className="screen-line-bottom-none">
      <div className="h-px" />
      <div className="stripe-divider" />
      <div className="screen-line-bottom h-px" />

      <div className="flex items-center justify-center py-4">
        <h2 className="text-center text-sm/none font-medium tracking-wide text-muted-foreground uppercase">
          {t("handwritten.trustedBy")}
        </h2>
      </div>

      <div className="screen-line-bottom h-px" />

      <div className="grid gap-4 py-4 sm:hidden">
        {testimonialsMobile.map((item) => (
          <TestimonialItem
            key={item.url}
            className="screen-line-top screen-line-bottom"
            {...item}
          />
        ))}
      </div>

      <PanelContent className="hidden gap-2 p-2 sm:grid sm:grid-cols-2">
        {testimonialsFeatured.map((item) => (
          <TestimonialSpotlight
            key={item.url}
            className="rounded-none bg-background inset-ring-foreground/20 [--spotlight-size:50%]"
          >
            <TestimonialItem {...item} showIcon />
          </TestimonialSpotlight>
        ))}

        <div className="col-span-2 border border-foreground/20">
          <TestimonialsMarquee data={testimonialsRow1} play={play} />

          <div className="h-px bg-foreground/20" />

          <TestimonialsMarquee
            data={testimonialsRow2}
            side="right"
            play={play}
          />
        </div>
      </PanelContent>

      <div className="h-px" />

      {/* <div className="screen-line-top flex justify-center py-4">
        <Button
          className="gap-2 pr-2.5 pl-3"
          variant="eink"
          size="sm"
          nativeButton={false}
          render={<Link href="/testimonials" />}
        >
          All builders
          <ArrowRightIcon />
        </Button>
      </div> */}

      <HandwrittenNote
        className="top-14 left-full ml-3 hidden w-36 flex-col items-start xl:flex"
        aria-hidden
      >
        <span className="-rotate-3">
          {t("handwritten.madeMyDay")}
          <span className="block" />
          {t("handwritten.keepsMeGoing")}
        </span>
        <HandwrittenArrow className="mt-2 -rotate-3" />
      </HandwrittenNote>
    </Panel>
  )
}

function TestimonialsMarquee({
  data,
  side,
  play,
}: {
  data: TestimonialType[]
  side?: MarqueeProps["side"]
  play?: boolean
}) {
  return (
    <Marquee
      className={cn("scroll-px-2", !play && "**:paused")}
      side={side}
      speed={30}
      gap="0px"
      autoFill
    >
      <MarqueeContent>
        {data.map((item) => (
          <MarqueeItem key={item.url} className="w-xs">
            <TestimonialItem
              className="border-r border-foreground/20 bg-background transition-[background-color] ease-out hover:bg-accent-muted"
              {...item}
            />
          </MarqueeItem>
        ))}
      </MarqueeContent>
    </Marquee>
  )
}

// Toggling `play` re-renders every row, items only depend on static data
const TestimonialItem = memo(function TestimonialItem({
  className,
  authorAvatar,
  authorName,
  authorTagline,
  url,
  quote,
  icon,
  showIcon = false,
}: TestimonialType & { className?: string; showIcon?: boolean }) {
  return (
    <Testimonial className={cn("group/testimonial relative", className)}>
      <TestimonialQuote className="font-serif text-base">
        <p>
          <Twemoji className="grayscale transition-[filter] duration-300 ease-[cubic-bezier(0.42,0,0.58,1)] group-hover/testimonial:grayscale-0 group-has-focus-visible/testimonial:grayscale-0">
            {quote}
          </Twemoji>
        </p>
      </TestimonialQuote>

      <TestimonialAuthor>
        <TestimonialAvatar>
          <TestimonialAvatarImg
            className="grayscale transition-[filter] duration-300 ease-[cubic-bezier(0.42,0,0.58,1)] group-hover/testimonial:grayscale-0 group-has-focus-visible/testimonial:grayscale-0"
            src={authorAvatar}
            alt={authorName}
            loading="lazy"
            decoding="async"
          />
          <TestimonialAvatarRing />
        </TestimonialAvatar>

        <TestimonialAuthorName className="font-medium">
          <a href={url} target="_blank" rel="noopener">
            <span className="absolute inset-0" aria-hidden />
            {authorName}
          </a>
          {/* {isVerified && (
            <TestimonialVerifiedBadge className="text-info">
              <VerifiedIcon />
            </TestimonialVerifiedBadge>
          )} */}
        </TestimonialAuthorName>
        <TestimonialAuthorTagline>{authorTagline}</TestimonialAuthorTagline>
      </TestimonialAuthor>

      {showIcon && icon && (
        <div
          className="pointer-events-none absolute right-3 bottom-3 flex size-8 items-center justify-center [&_svg]:size-4 [&_svg]:text-foreground/90"
          aria-hidden
        >
          {icon}
        </div>
      )}
    </Testimonial>
  )
})
