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
import type { PublicNumber } from "@/features/content/site-config-content"
import { Panel } from "@/features/portfolio/components/panel"

const ID = "numbers"

export async function Numbers({ items }: { items: PublicNumber[] }) {
  const t = await getTranslations("home")
  const locale = toFormatLocale(await getLocale())
  const labels: Record<string, string> = {
    githubStars: t("numbers.githubStars"),
    npmDownloads: t("numbers.npmDownloads"),
    pageViews: t("numbers.pageViews"),
    xFollowers: t("numbers.xFollowers"),
  }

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
        {items.map((item) => (
          <Stat
            key={item.key}
            label={item.label ?? labels[item.key] ?? item.key}
            value={item.value}
            locale={locale}
          />
        ))}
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
