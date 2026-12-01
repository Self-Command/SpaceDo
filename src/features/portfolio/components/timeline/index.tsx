import { getTranslations } from "next-intl/server"

import { cn } from "@/lib/utils"
import { Markdown } from "@/components/markdown"
import {
  TimescaleAge,
  TimescaleContent,
  TimescaleHeader,
  TimescaleItem,
  TimescaleRail,
  TimescaleRoot,
  TimescaleTick,
  TimescaleTrack,
  TimescaleViewport,
  TimescaleYear,
} from "@/registry/components/timescale"
import {
  TIMELINE_BIRTH_YEAR,
  TIMELINE_MILESTONES,
} from "@/features/portfolio/data/timeline"

export async function Timeline({
  className,
  ...props
}: React.ComponentProps<typeof TimescaleRoot>) {
  const t = await getTranslations("timeline")

  return (
    <TimescaleRoot className={cn("w-full", className)} {...props}>
      <TimescaleHeader>
        <TimescaleAge>{t("age")}</TimescaleAge>
        <TimescaleYear>{t("years")}</TimescaleYear>
      </TimescaleHeader>

      <TimescaleViewport>
        <TimescaleTrack>
          <TimescaleRail />

          {TIMELINE_MILESTONES.map((milestone) => (
            <TimescaleItem key={milestone.year}>
              <TimescaleTick />
              <TimescaleAge>
                {milestone.year - TIMELINE_BIRTH_YEAR}
              </TimescaleAge>
              <TimescaleYear>{milestone.year}</TimescaleYear>
              {milestone.content && (
                <TimescaleContent className="typeset typeset-timescale">
                  <Markdown>{milestone.content}</Markdown>
                </TimescaleContent>
              )}
            </TimescaleItem>
          ))}
        </TimescaleTrack>
      </TimescaleViewport>
    </TimescaleRoot>
  )
}
