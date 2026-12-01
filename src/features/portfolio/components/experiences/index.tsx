import { ChevronDownIcon } from "lucide-react"
import { getTranslations } from "next-intl/server"

import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import {
  Panel,
  PanelHeader,
  PanelTitle,
} from "@/features/portfolio/components/panel"
import { PanelTitleCopy } from "@/features/portfolio/components/panel-title-copy"
import type { Experience } from "@/features/portfolio/types/experiences"

import { ExperienceItem } from "./experience-item"

const ID = "experience"
const MAX = 3

export async function Experiences({
  experiences: source,
}: {
  experiences: Experience[]
}) {
  const t = await getTranslations("portfolio")
  const nav = await getTranslations("nav")
  const common = await getTranslations("common")
  const experiences = source.map((experience) => {
    if (experience.id !== "independent") {
      return experience
    }

    return {
      ...experience,
      positions: experience.positions.map((position) =>
        position.id === "indie-developer"
          ? {
              ...position,
              title: t("experience.independent.positionTitle"),
              description: t("experience.independent.description"),
            }
          : position
      ),
    }
  })

  return (
    <Panel id={ID}>
      <PanelHeader>
        <PanelTitle>
          <a href={`#${ID}`}>{nav("experience")}</a>
          <PanelTitleCopy id={ID} />
        </PanelTitle>
      </PanelHeader>

      <div className="px-4">
        <ExperienceList experiences={experiences.slice(0, MAX)} />
      </div>

      {source.length > MAX && (
        <Collapsible className="group/collapsible">
          <CollapsibleContent render={<div className="px-4" />}>
            <ExperienceList experiences={experiences.slice(MAX)} />
          </CollapsibleContent>

          <div className="-mt-px flex items-center justify-center py-4">
            <CollapsibleTrigger
              render={
                <Button className="gap-2 pr-2.5 pl-3" variant="eink" size="sm">
                  <span className="hidden group-data-closed/collapsible:block">
                    {common("showMore")}
                  </span>

                  <span className="hidden group-data-open/collapsible:block">
                    {common("showLess")}
                  </span>

                  <ChevronDownIcon className="group-data-open/collapsible:rotate-180" />
                </Button>
              }
            />
          </div>
        </Collapsible>
      )}
    </Panel>
  )
}

function ExperienceList({ experiences }: { experiences: Experience[] }) {
  return (
    <>
      {experiences.map((experience) => (
        <ExperienceItem key={experience.id} experience={experience} />
      ))}
    </>
  )
}
