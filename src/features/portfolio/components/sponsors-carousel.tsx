import { getTranslations } from "next-intl/server"

import { imageFitStyle } from "@/config/image-fit"
import { LogosCarousel } from "@/registry/components/logos-carousel"
import { SPONSORS } from "@/features/sponsor/data"
import type { PublicSponsor } from "@/features/sponsor/types"

import { HandwrittenArrow, HandwrittenNote } from "./handwritten-note"
import { Panel } from "./panel"

export async function SponsorsCarousel({
  sponsors,
}: {
  sponsors?: PublicSponsor[]
} = {}) {
  const t = await getTranslations("home")
  const items = sponsors ?? SPONSORS

  return (
    <Panel className="@container screen-line-bottom-none screen-line-top-none">
      <div className="pointer-events-none absolute inset-0 -z-1 grid grid-cols-3 *:border-r *:border-dashed *:border-line @2xl:grid-cols-4">
        <div />
        <div />
        <div className="@max-2xl:hidden" />
      </div>

      <div className="flex justify-center">
        <div className="bg-background px-2 py-4">
          <h2 className="text-center text-sm/none font-medium tracking-wide text-muted-foreground uppercase">
            {t("sponsors.proudlySupportedBy")}
          </h2>
        </div>
      </div>

      <div className="screen-line-bottom h-px" />

      <ul className="sr-only">
        {items.map((sponsor) => (
          <li key={sponsor.name}>{sponsor.name}</li>
        ))}
      </ul>

      <div
        className="grid grid-cols-3 py-2 text-foreground/90 @2xl:hidden"
        aria-hidden
      >
        {items.map((sponsor) => (
          <SponsorMark key={sponsor.name} sponsor={sponsor} />
        ))}
      </div>

      <div className="@max-2xl:hidden" aria-hidden>
        <LogosCarousel className="w-full py-4 text-foreground/90 [--column-count:4]">
          {items.map((sponsor) => (
            <SponsorMark key={sponsor.name} sponsor={sponsor} />
          ))}
        </LogosCarousel>
      </div>

      <HandwrittenNote
        className="top-6 right-full mr-3 hidden w-20 flex-col items-end lg:flex"
        aria-hidden
      >
        <span className="-rotate-6">{t("handwritten.bigThanks")}</span>
        <HandwrittenArrow className="size-7 -scale-x-100 -rotate-6" />
      </HandwrittenNote>
    </Panel>
  )
}

function SponsorMark({
  sponsor,
}: {
  sponsor: PublicSponsor | (typeof SPONSORS)[number]
}) {
  if ("logo" in sponsor) {
    return <sponsor.logo className="h-auto w-full" />
  }

  if (sponsor.logoUrl) {
    return (
      <img
        src={sponsor.logoUrl}
        alt={sponsor.name}
        className="h-auto w-full"
        style={imageFitStyle("logo", "contain")}
      />
    )
  }

  return (
    <span className="flex h-full items-center justify-center px-3 font-medium">
      {sponsor.name}
    </span>
  )
}
