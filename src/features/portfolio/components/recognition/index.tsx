import { getTranslations } from "next-intl/server"

import { CollapsibleList } from "@/components/collapsible-list"
import {
  Panel,
  PanelHeader,
  PanelTitle,
  PanelTitleSup,
} from "@/features/portfolio/components/panel"
import { PanelTitleCopy } from "@/features/portfolio/components/panel-title-copy"
import { RECOGNITION } from "@/features/portfolio/data/recognition"

import { RecognitionItem } from "./recognition-item"

const ID = "recognition"

export async function Recognition() {
  const nav = await getTranslations("nav")
  const common = await getTranslations("common")

  return (
    <Panel id={ID}>
      <PanelHeader>
        <PanelTitle>
          <a href={`#${ID}`}>{nav("recognition")}</a>
          <PanelTitleSup>({RECOGNITION.length})</PanelTitleSup>
          <PanelTitleCopy id={ID} />
        </PanelTitle>
      </PanelHeader>

      <CollapsibleList
        items={RECOGNITION}
        max={4}
        showMoreLabel={common("showMore")}
        showLessLabel={common("showLess")}
        keyExtractor={(entry) => entry.key}
        renderItem={(entry) => <RecognitionItem entry={entry} />}
      />
    </Panel>
  )
}
