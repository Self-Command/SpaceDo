import { addQueryParams } from "@/utils/url"
import { getTranslations } from "next-intl/server"

import { imageFitStyle } from "@/config/image-fit"
import { UTM_PARAMS } from "@/config/site"
import { cn } from "@/lib/utils"
import { SponsorItem } from "@/features/sponsor/components/sponsor-item"
import { SPONSORS } from "@/features/sponsor/data"
import type { PublicSponsor, SponsorTier } from "@/features/sponsor/types"

import { Panel, PanelDescription, PanelHeader, PanelTitle } from "./panel"

const FEATURED_TIERS = new Set<SponsorTier>([
  "osp",
  "platinum",
  "gold",
  "silver",
])

const ID = "sponsors"

export async function Sponsors({
  sponsors,
}: {
  sponsors?: PublicSponsor[]
} = {}) {
  const t = await getTranslations("home")
  const a11y = await getTranslations("a11y")
  const featured = (sponsors ?? SPONSORS).filter((sponsor) =>
    FEATURED_TIERS.has(sponsor.tier)
  )

  return (
    <Panel id={ID} className="screen-line-bottom-none">
      <PanelHeader>
        <PanelTitle>{t("sponsors.title")}</PanelTitle>

        <PanelDescription>{t("sponsors.description")}</PanelDescription>
      </PanelHeader>

      <div className="relative py-4">
        <div className="pointer-events-none absolute inset-0 -z-1 grid grid-cols-1 gap-4 max-sm:hidden sm:grid-cols-2">
          <div className="border-r border-line" />
          <div className="border-l border-line" />
        </div>

        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {featured.map((item) => (
            <ListItem key={item.name}>
              <SponsorItem
                className="min-h-22.5 [&_svg]:w-full [&_svg]:max-w-75 [&_svg]:shrink-0"
                href={addQueryParams(item.url, UTM_PARAMS)}
                aria-label={a11y("companyLogo", { company: item.name })}
              >
                {"logo" in item ? (
                  <item.logo aria-hidden />
                ) : item.logoUrl ? (
                  <img
                    src={item.logoUrl}
                    alt={item.name}
                    className="size-full max-h-20"
                    style={imageFitStyle("logo", "contain")}
                  />
                ) : (
                  <span className="px-4 font-medium">{item.name}</span>
                )}
              </SponsorItem>
            </ListItem>
          ))}

          {/* <ListItem>
            <SponsorItem
              className="h-full min-h-22.5"
              href={SPONSORSHIP_URL}
              aria-label={a11y("sponsorMyWork")}
            >
              <PlusIcon
                className="flex size-full items-center justify-center text-muted-foreground"
                size={24}
                aria-hidden
              />
            </SponsorItem>
          </ListItem> */}
        </ul>
      </div>

      {/* <div className="screen-line-top -mb-px flex justify-center py-4">
        <Button
          className="gap-2 pr-2.5 pl-3"
          variant="eink"
          size="sm"
          nativeButton={false}
          render={<Link href="/sponsors" />}
        >
          {a11y("allSponsors")}
          <ArrowRightIcon />
        </Button>
      </div> */}
    </Panel>
  )
}

function ListItem({ className, ...props }: React.ComponentProps<"li">) {
  return (
    <li
      className={cn(
        "max-sm:screen-line-top max-sm:screen-line-bottom",
        "sm:nth-[2n+1]:screen-line-top sm:nth-[2n+1]:screen-line-bottom",
        className
      )}
      {...props}
    />
  )
}
