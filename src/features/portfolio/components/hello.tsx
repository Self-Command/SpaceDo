import { getTranslations } from "next-intl/server"

import { Markdown } from "@/components/markdown"
import { HelloTitle } from "@/features/portfolio/components/hello-title"
import {
  Panel,
  PanelContent,
  PanelHeader,
} from "@/features/portfolio/components/panel"

const ID = "hello"

export async function Hello({ about }: { about?: string }) {
  const t = await getTranslations("home")
  const portfolio = await getTranslations("portfolio")

  return (
    <Panel id={ID} className="screen-line-bottom-none">
      <PanelHeader>
        <h2 className="sr-only">{t("about")}</h2>
        <HelloTitle />
      </PanelHeader>

      <PanelContent>
        <div className="typeset typeset-description [&_li]:ps-0.5 [&_ul]:ps-3.5">
          <Markdown>{about ?? portfolio("user.about")}</Markdown>
        </div>
      </PanelContent>

      <div className="screen-line-bottom h-px" />
      <div className="stripe-divider" />
      <div className="screen-line-bottom h-px" />
    </Panel>
  )
}
