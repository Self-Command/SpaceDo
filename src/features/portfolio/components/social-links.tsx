import { addQueryParams } from "@/utils/url"
import { GlobeIcon } from "lucide-react"
import { getTranslations } from "next-intl/server"

import { UTM_PARAMS } from "@/config/site"
import { Button } from "@/components/ui/button"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import {
  HandwrittenArrow,
  HandwrittenNote,
} from "@/features/portfolio/components/handwritten-note"
import { Panel, PanelContent } from "@/features/portfolio/components/panel"
import { SOCIAL_ICONS } from "@/features/portfolio/components/social-link-icons"
import { SOCIAL_LINKS } from "@/features/portfolio/data/social-links"
import type { SocialLinkData } from "@/features/portfolio/data/types"

const SOCIAL_TITLES: Record<string, string> = {
  bilibili: "Bilibili",
  github: "GitHub",
  x: "X",
}

const FALLBACK_LINKS: SocialLinkData[] = SOCIAL_LINKS.map((item) => ({
  id: `static-${item.name}`,
  platform: item.name,
  handle: item.handle,
  url: item.href,
  sameAs: item.sameAs ?? true,
}))

export async function SocialLinks({
  links = FALLBACK_LINKS,
}: {
  links?: SocialLinkData[]
}) {
  const t = await getTranslations("home")
  const a11y = await getTranslations("a11y")

  return (
    <Panel className="screen-line-bottom-none screen-line-top-none">
      <h2 className="sr-only">{a11y("socialLinks")}</h2>

      <PanelContent>
        <ul className="flex flex-wrap gap-2">
          {links.map((item) => (
            <li key={item.id}>
              <Tooltip>
                <TooltipTrigger
                  render={
                    <Button
                      className="[&_svg:not([class*='size-'])]:size-4.5"
                      variant="eink"
                      size="icon-sm"
                      nativeButton={false}
                      render={
                        <a
                          href={addQueryParams(item.url, UTM_PARAMS)}
                          target="_blank"
                          rel="noopener"
                        >
                          {item.platform in SOCIAL_ICONS ? (
                            SOCIAL_ICONS[
                              item.platform as keyof typeof SOCIAL_ICONS
                            ]
                          ) : (
                            <GlobeIcon />
                          )}
                          <span className="sr-only">
                            {SOCIAL_TITLES[item.platform] ?? item.platform}
                          </span>
                        </a>
                      }
                    />
                  }
                />
                <TooltipContent>
                  {SOCIAL_TITLES[item.platform] ?? item.platform}
                  {item.handle ? ` (${item.handle})` : ""}
                </TooltipContent>
              </Tooltip>
            </li>
          ))}
        </ul>
      </PanelContent>

      <HandwrittenNote className="-top-7 right-full mr-4 hidden w-20 flex-col items-end lg:flex">
        <span className="-rotate-6">{t("handwritten.followMe")}</span>
        <HandwrittenArrow className="size-7 translate-x-3 -scale-x-100 -rotate-6" />
      </HandwrittenNote>
    </Panel>
  )
}
