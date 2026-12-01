import type { Metadata } from "next"
import Link from "next/link"
import { localizedPath } from "@/i18n/path"
import { Grip, LayoutDashboard } from "lucide-react"
import { getLocale, getTranslations } from "next-intl/server"

import { X_HANDLE } from "@/config/site"
import { jsonLdBreadcrumbList, JsonLdScript } from "@/lib/json-ld"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  PageHeading,
  PageHeadingTagline,
  PageHeadingTitle,
} from "@/components/page-heading"
import { RemountOnThemeChange } from "@/components/remount-on-theme-change"
import AppleCarouselDemo from "@/registry/examples/apple-carousel-demo"
import AppleHelloEffectAllDemo from "@/registry/examples/apple-hello-effect-languages-demo"
import BrandAssetsMenuDemo from "@/registry/examples/brand-assets-menu-demo"
import ChevronsUpDownIconDemo from "@/registry/examples/chevrons-up-down-icon-demo"
import CodeBlockCommandDemo from "@/registry/examples/code-block-command-demo"
import CopyButtonDemo from "@/registry/examples/copy-button-demo"
import DotGridSpotlightDemo from "@/registry/examples/dot-grid-spotlight-demo"
import ElasticSliderDemo from "@/registry/examples/elastic-slider-demo"
import FluidGradientTextDemo from "@/registry/examples/fluid-gradient-text-demo"
import FoldableDemo from "@/registry/examples/foldable-demo"
import GitHubContributionsDemo from "@/registry/examples/github-contributions-demo"
import GlowCardGridDemo from "@/registry/examples/glow-card-grid-demo"
import IconSwapDemo from "@/registry/examples/icon-swap-demo"
import IpodClassicDemo from "@/registry/examples/ipod-classic-demo"
import JpgCardHolderDemo from "@/registry/examples/jpg-card-holder-demo"
import LogosFlipDemo from "@/registry/examples/logos-flip-demo"
import MiddleTruncationDemo from "@/registry/examples/middle-truncation-demo"
import MobiusLoopIconDemo from "@/registry/examples/mobius-loop-icon-demo"
import ScrollFadeEffectDemo from "@/registry/examples/scroll-fade-effect-demo"
import ShimmeringTextDemo2 from "@/registry/examples/shimmering-text-demo-02"
import SlideToUnlockDemo from "@/registry/examples/slide-to-unlock-demo"
import SpotlightLogoDemo from "@/registry/examples/spotlight-logo-demo"
import StatusButtonDemo from "@/registry/examples/status-button-demo"
import SwipeActionsDemo from "@/registry/examples/swipe-actions-demo"
import TestimonialSpotlightDemo from "@/registry/examples/testimonial-spotlight-demo"
import TestimonialsMarqueeDemo from "@/registry/examples/testimonials-marquee-demo"
import TextSwapDemo from "@/registry/examples/text-swap-demo"
import ThemeToggleEffectDemo from "@/registry/examples/theme-toggle-effect-demo"
import TwemojiDemo from "@/registry/examples/twemoji-demo"
import WalletDemo from "@/registry/examples/wallet-demo"
import WheelPickerDemo from "@/registry/examples/wheel-picker-demo"

import { GridItem } from "./grid-item"

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const t = await getTranslations("componentsUi.showcase")
  const title = t("title")
  const description = t("description")
  const path = localizedPath(locale, "/components/showcase")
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

export default async function ComponentsShowcasePage() {
  const locale = await getLocale()
  const t = await getTranslations("componentsUi")

  return (
    <>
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
          {
            name: t("showcase.title"),
            href: localizedPath(locale, "/components/showcase"),
          },
        ])}
      />

      <PageHeading>
        <PageHeadingTagline>{t("showcase.tagline")}</PageHeadingTagline>
        <PageHeadingTitle>{t("showcase.description")}</PageHeadingTitle>
      </PageHeading>

      <div className="flex items-center justify-end gap-1 p-1">
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                className="size-7 border-none text-muted-foreground"
                variant="ghost"
                size="icon-sm"
                nativeButton={false}
                render={<Link href="/components" />}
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
                className="size-7"
                variant="outline"
                size="icon-sm"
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

      <div className="grid auto-rows-[minmax(--spacing(42),auto)] grid-cols-1 gap-1 p-1 md:grid-cols-3">
        <GridItem className="md:row-span-2">
          <AppleHelloEffectAllDemo />
        </GridItem>

        <GridItem>
          <RemountOnThemeChange>
            <SlideToUnlockDemo />
          </RemountOnThemeChange>
        </GridItem>

        <GridItem>
          <ThemeToggleEffectDemo />
        </GridItem>

        <GridItem className="md:row-span-2">
          <ElasticSliderDemo />
        </GridItem>

        <GridItem className="*:max-w-xs md:row-span-2">
          <WalletDemo />
        </GridItem>

        <GridItem className="**:data-rwp-wrapper:rounded-xl md:row-span-2">
          <WheelPickerDemo />
        </GridItem>

        <GridItem>
          <TestimonialSpotlightDemo />
        </GridItem>

        <GridItem className="md:row-span-2">
          <MiddleTruncationDemo />
        </GridItem>

        <GridItem className="px-0 md:col-span-2 md:row-span-2">
          <GitHubContributionsDemo />
        </GridItem>

        <GridItem>
          <TextSwapDemo />
        </GridItem>

        <GridItem className="md:col-span-3">
          <LogosFlipDemo />
        </GridItem>

        <GridItem className="pt-10 *:w-40 sm:*:w-44 md:row-span-2">
          <JpgCardHolderDemo />
        </GridItem>

        <GridItem>
          <CopyButtonDemo />
        </GridItem>

        <GridItem>
          <BrandAssetsMenuDemo />
        </GridItem>

        <GridItem className="[--code:var(--surface)]">
          <CodeBlockCommandDemo />
        </GridItem>

        <GridItem>
          <StatusButtonDemo />
        </GridItem>

        <GridItem className="overflow-clip px-0 **:data-[slot=apple-carousel-item]:h-96 md:col-span-2 md:row-span-2">
          <AppleCarouselDemo />
        </GridItem>

        <GridItem>
          <IconSwapDemo />
        </GridItem>

        <GridItem>
          <TwemojiDemo />
        </GridItem>

        <GridItem className="md:row-span-2">
          <FoldableDemo />
        </GridItem>

        <GridItem className="md:col-span-2 md:row-span-2">
          <FluidGradientTextDemo />
        </GridItem>

        <GridItem>
          <ShimmeringTextDemo2 />
        </GridItem>

        <GridItem className="md:row-span-2">
          <SpotlightLogoDemo />
        </GridItem>

        <GridItem className="*:max-w-xs md:row-span-3">
          <IpodClassicDemo />
        </GridItem>

        <GridItem className="md:row-span-2">
          <SwipeActionsDemo />
        </GridItem>

        <div className="grid grid-cols-2 gap-1">
          <GridItem>
            <MobiusLoopIconDemo />
          </GridItem>

          <GridItem>
            <ChevronsUpDownIconDemo />
          </GridItem>
        </div>

        <GridItem className="overflow-hidden px-0 md:col-span-3">
          <TestimonialsMarqueeDemo />
        </GridItem>

        <GridItem className="md:col-span-2 md:row-span-2">
          <GlowCardGridDemo />
        </GridItem>

        <GridItem className="**:data-[slot=scroll-fade-effect-demo]:rounded-xl">
          <ScrollFadeEffectDemo />
        </GridItem>

        <GridItem className="overflow-clip p-0 *:aspect-video *:w-full *:rounded-none *:border-none">
          <DotGridSpotlightDemo />
        </GridItem>
      </div>
    </>
  )
}
