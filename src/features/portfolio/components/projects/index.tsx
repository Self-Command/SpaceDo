import { getTranslations } from "next-intl/server"

import { CollapsibleList } from "@/components/collapsible-list"
import {
  Panel,
  PanelHeader,
  PanelTitle,
  PanelTitleSup,
} from "@/features/portfolio/components/panel"
import { PanelTitleCopy } from "@/features/portfolio/components/panel-title-copy"
import type { Project } from "@/features/portfolio/types/projects"

import { ProjectItem } from "./project-item"

const ID = "projects"

const PROJECT_DESCRIPTION_KEYS = {
  spacedo: "projects.spacedo.description",
  "ai-key-scanner": "projects.ai-key-scanner.description",
  roamlog: "projects.roamlog.description",
  "opencode-hermes-gateway": "projects.opencode-hermes-gateway.description",
  "chaoxing-workbench-mcp": "projects.chaoxing-workbench-mcp.description",
  "agora-weave": "projects.agora-weave.description",
  "live-event-wall": "projects.live-event-wall.description",
} as const

export async function Projects({ projects: source }: { projects: Project[] }) {
  const t = await getTranslations("portfolio")
  const nav = await getTranslations("nav")
  const common = await getTranslations("common")
  const projects = source.map((project) => {
    const key =
      PROJECT_DESCRIPTION_KEYS[
        project.id as keyof typeof PROJECT_DESCRIPTION_KEYS
      ]
    return key ? { ...project, description: t(key) } : project
  })

  return (
    <Panel id={ID}>
      <PanelHeader>
        <PanelTitle>
          <a href={`#${ID}`}>{nav("projects")}</a>
          <PanelTitleSup>({source.length})</PanelTitleSup>
          <PanelTitleCopy id={ID} />
        </PanelTitle>
      </PanelHeader>

      <CollapsibleList
        items={projects}
        max={4}
        showMoreLabel={common("showMore")}
        showLessLabel={common("showLess")}
        renderItem={(item) => <ProjectItem project={item} />}
      />
    </Panel>
  )
}
