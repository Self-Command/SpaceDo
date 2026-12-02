import type { Metadata } from "next"
import { localizedPath } from "@/i18n/path"
import { addQueryParams } from "@/utils/url"
import { ArrowUpRightIcon } from "lucide-react"
import { getLocale, getTranslations } from "next-intl/server"

import { SPONSORSHIP_URL, UTM_PARAMS, X_HANDLE } from "@/config/site"
import { jsonLdBreadcrumbList, JsonLdScript } from "@/lib/json-ld"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  PageHeading,
  PageHeadingDescription,
  PageHeadingTagline,
  PageHeadingTitle,
} from "@/components/page-heading"
import { getPublicMarketingContent } from "@/features/content/marketing-content"
import { SponsorItem } from "@/features/sponsor/components/sponsor-item"
import { INDIVIDUAL_SPONSORS, SPONSORS } from "@/features/sponsor/data"
import type {
  IndividualSponsor,
  SponsorTier,
  SponsorTierColumns,
} from "@/features/sponsor/types"
import { SPONSOR_TIERS } from "@/features/sponsor/types"

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale()
  const t = await getTranslations("componentsUi.sponsors")
  const title = t("title")
  const description = t("description")
  const path = localizedPath(locale, "/sponsors")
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

type SponsorView = {
  logo?: (props: React.ComponentProps<"svg">) => React.JSX.Element
  logoUrl?: string
  name: string
  tier: SponsorTier
  url: string
}

function groupSponsors(sponsors: SponsorView[]) {
  return sponsors.reduce(
    (acc, sponsor) => {
      if (!acc[sponsor.tier]) {
        acc[sponsor.tier] = []
      }
      acc[sponsor.tier].push(sponsor)
      return acc
    },
    {} as Record<SponsorTier, SponsorView[]>
  )
}

export default async function Page() {
  const locale = await getLocale()
  const t = await getTranslations("componentsUi")
  const marketing = await getPublicMarketingContent(locale)
  const databaseSponsors = marketing?.sponsors ?? []
  const databaseOrganizations = databaseSponsors
    .filter((item) => item.kind === "organization")
    .map<SponsorView>((item) => ({
      name: item.name,
      url: item.url,
      tier: item.tier as SponsorTier,
      logoUrl: item.logoUrl,
    }))
  const databaseIndividuals = databaseSponsors
    .filter((item) => item.kind === "individual")
    .map((item) => ({ githubUsername: item.githubUsername }))
  const sponsors = databaseOrganizations.length
    ? databaseOrganizations
    : (SPONSORS as SponsorView[])
  const individualSponsors = databaseIndividuals.length
    ? databaseIndividuals
    : INDIVIDUAL_SPONSORS
  const sponsorsByTier = groupSponsors(sponsors)
  const sponsorTitles: Record<SponsorTier, string> = {
    platinum: t("sponsors.tiers.platinum"),
    gold: t("sponsors.tiers.gold"),
    silver: t("sponsors.tiers.silver"),
    osp: t("sponsors.tiers.osp"),
  }

  return (
    <>
      <JsonLdScript
        data={jsonLdBreadcrumbList([
          {
            name: t("common.home"),
            href: localizedPath(locale, "/"),
          },
          {
            name: t("sponsors.title"),
            href: localizedPath(locale, "/sponsors"),
          },
        ])}
      />

      <div>
        <PageHeading>
          <PageHeadingTagline>{t("sponsors.tagline")}</PageHeadingTagline>
          <PageHeadingTitle>{t("sponsors.heading")}</PageHeadingTitle>
          <PageHeadingDescription>
            {t("sponsors.description")}
          </PageHeadingDescription>
        </PageHeading>

        <div className="h-4" />

        <div className="screen-line-bottom h-px" />

        {SPONSOR_TIERS.map((tier) => (
          <SponsorsGroup
            key={tier.name}
            title={sponsorTitles[tier.name]}
            columns={tier.columns}
            sponsors={sponsorsByTier[tier.name] ?? []}
            logoLabel={(name) => t("sponsors.logo", { name })}
          />
        ))}

        <IndividualSponsorsGroup
          title={t("sponsors.individual")}
          sponsors={individualSponsors}
        />

        <div className="flex justify-center py-4">
          <Button
            className="gap-2 border-none pr-2.5 pl-3"
            size="sm"
            nativeButton={false}
            render={<a href={SPONSORSHIP_URL} target="_blank" rel="noopener" />}
          >
            {t("sponsors.cta")}
            <ArrowUpRightIcon />
          </Button>
        </div>

        <div className="screen-line-top h-4" />
      </div>
    </>
  )
}

type GridLayout = {
  grid: string
  guides: string[]
  rows: string
}

const GRID_LAYOUTS: Record<SponsorTierColumns, GridLayout> = {
  2: {
    grid: "grid-cols-1 sm:grid-cols-2",
    guides: ["max-sm:hidden", "border-l max-sm:hidden"],
    rows: "max-sm:*:screen-line-bottom sm:*:nth-[2n+1]:screen-line-bottom",
  },
  3: {
    grid: "grid-cols-2 sm:grid-cols-3",
    guides: ["", "border-l", "border-l max-sm:hidden"],
    rows: "max-sm:*:nth-[2n+1]:screen-line-bottom sm:*:nth-[3n+1]:screen-line-bottom",
  },
}

function SponsorsGroup({
  title,
  columns,
  sponsors,
  logoLabel,
}: {
  title: string
  columns: SponsorTierColumns
  sponsors: SponsorView[]
  logoLabel: (name: string) => string
}) {
  if (sponsors.length === 0) {
    return null
  }

  const layout = GRID_LAYOUTS[columns]

  return (
    <div>
      <SponsorsGroupTitle>{title}</SponsorsGroupTitle>

      <SponsorsGrid layout={layout}>
        {sponsors.map((item) => (
          <li key={item.name}>
            <SponsorItem
              href={addQueryParams(item.url, UTM_PARAMS)}
              aria-label={logoLabel(item.name)}
              data-tier={item.tier}
              className="min-h-15 data-[tier=gold]:min-h-18 data-[tier=platinum]:min-h-22.5 [&_svg]:w-full [&_svg]:max-w-50 [&_svg]:shrink-0 data-[tier=gold]:[&_svg]:max-w-60 data-[tier=platinum]:[&_svg]:max-w-75"
            >
              {item.logo ? (
                <item.logo aria-hidden />
              ) : item.logoUrl ? (
                <img
                  src={item.logoUrl}
                  alt=""
                  className="max-h-12 w-full max-w-50 object-contain"
                />
              ) : (
                <span className="truncate font-medium">{item.name}</span>
              )}
            </SponsorItem>
          </li>
        ))}
      </SponsorsGrid>
    </div>
  )
}

function IndividualSponsorsGroup({
  title,
  sponsors,
}: {
  title: string
  sponsors: IndividualSponsor[]
}) {
  if (sponsors.length === 0) {
    return null
  }

  return (
    <div>
      <SponsorsGroupTitle>{title}</SponsorsGroupTitle>

      <SponsorsGrid layout={GRID_LAYOUTS[3]}>
        {sponsors.map((item) => (
          <li key={item.githubUsername}>
            <SponsorItem
              href={`https://github.com/${item.githubUsername}`}
              rel="noopener"
              className="h-12 justify-start px-4 font-mono text-sm"
            >
              <span className="truncate">{item.githubUsername}</span>
            </SponsorItem>
          </li>
        ))}
      </SponsorsGrid>
    </div>
  )
}

function SponsorsGrid({
  layout,
  children,
}: {
  layout: GridLayout
  children: React.ReactNode
}) {
  return (
    <div className="relative">
      <div
        className={cn(
          "pointer-events-none absolute inset-0 -z-1 grid",
          layout.grid
        )}
      >
        {layout.guides.map((guide, index) => (
          <div key={index} className={cn("border-line", guide)} />
        ))}
      </div>

      <ul className={cn("screen-line-top grid", layout.grid, layout.rows)}>
        {children}
      </ul>
    </div>
  )
}

function SponsorsGroupTitle(props: React.ComponentProps<"h2">) {
  return (
    <h2
      className="p-4 font-heading text-sm/none font-medium tracking-wider text-muted-foreground"
      {...props}
    />
  )
}
