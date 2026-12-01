import {
  formatCompactNumber,
  formatNumber,
  toFormatLocale,
} from "@/utils/format"
import { getLocale, getTranslations } from "next-intl/server"

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
import { Panel } from "@/features/portfolio/components/panel"
import { NUMBERS } from "@/features/portfolio/data/numbers"

const ID = "numbers"

export async function Numbers() {
  const t = await getTranslations("home")
  const locale = toFormatLocale(await getLocale())
  const { githubStars, npmDownloads, pageViews, xFollowers } = NUMBERS

  return (
    <Panel id={ID}>
      <div className="h-px" />
      <div className="stripe-divider" />
      <div className="screen-line-bottom h-px" />

      <div className="flex items-center justify-center py-4">
        <h2 className="text-center text-sm/none font-medium tracking-wide text-muted-foreground uppercase">
          {t("numbers.title")}
        </h2>
      </div>

      <div className="screen-line-bottom h-px" />

      <dl className="grid gap-4 p-4">
        <Stat
          label={t("numbers.githubStars")}
          value={githubStars}
          locale={locale}
        />
        <Stat
          label={t("numbers.xFollowers")}
          value={xFollowers}
          locale={locale}
        />
        <Stat
          label={t("numbers.npmDownloads")}
          value={npmDownloads}
          locale={locale}
        />
        <Stat
          label={t("numbers.pageViews")}
          value={pageViews}
          locale={locale}
        />
      </dl>
    </Panel>
  )
}

function Stat({
  label,
  value,
  locale,
}: {
  label: string
  value: number
  locale: "zh" | "en"
}) {
  return (
    <div className="flex items-baseline gap-2">
      {/* The leader is a pseudo-element because a `dl` group may only hold
          `dt` and `dd`, leaving no room for a decorative element. */}
      <dt className="flex flex-1 items-baseline gap-2 text-sm/4 after:flex-1 after:translate-y-0.75 after:border-b after:border-dashed after:border-line">
        {label}
      </dt>
      <dd className="text-sm/4 font-medium tabular-nums">
        <Tooltip>
          <TooltipTrigger render={<data value={value} tabIndex={0} />}>
            {formatCompactNumber(value, locale)}
          </TooltipTrigger>
          <TooltipContent className="tabular-nums">
            {formatNumber(value, locale)}
          </TooltipContent>
        </Tooltip>
      </dd>
    </div>
  )
}
