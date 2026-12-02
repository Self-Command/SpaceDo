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
  milestones: milestoneOverrides,
  className,
  ...props
}: React.ComponentProps<typeof TimescaleRoot> & {
  milestones?: Array<{ year: number; content?: string }>
}) {
  const t = await getTranslations("timeline")
  const milestones = milestoneOverrides?.length
    ? milestoneOverrides
    : TIMELINE_MILESTONES

  return (
    <TimescaleRoot className={cn("w-full", className)} {...props}>
      <TimescaleHeader>
        <TimescaleAge>{t("age")}</TimescaleAge>
        <TimescaleYear>{t("years")}</TimescaleYear>
      </TimescaleHeader>

      <TimescaleViewport>
        <TimescaleTrack>
          <TimescaleRail />

          {milestones.map((milestone, index) => (
            <TimescaleItem key={`${milestone.year}-${index}`}>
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
