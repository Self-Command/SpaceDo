import { Link } from "@/i18n/navigation"
import { ArrowRightIcon } from "lucide-react"
import { getTranslations } from "next-intl/server"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { BlockItem } from "@/features/blocks/components/block-item"
import { getBlockCopy } from "@/features/blocks/lib/block-copy"
import { getPublicBlocks } from "@/features/content/registry-content"

import { HandwrittenArrow, HandwrittenNote } from "../handwritten-note"
import { Panel, PanelHeader, PanelTitle, PanelTitleSup } from "../panel"
import { PanelTitleCopy } from "../panel-title-copy"

const ID = "blocks"

export async function Blocks({ locale }: { locale: "zh" | "en" }) {
  const t = await getTranslations({ locale, namespace: "blocks" })
  const allBlocks = await getPublicBlocks(locale)

  return (
    <Panel id={ID}>
      <PanelHeader>
        <PanelTitle>
          <a href={`#${ID}`}>{t("page.title")}</a>
          <PanelTitleSup>({allBlocks.length})</PanelTitleSup>
          <PanelTitleCopy id={ID} />
        </PanelTitle>
      </PanelHeader>

      <HandwrittenNote
        className="top-16 right-full mr-4 hidden w-36 flex-col items-end xl:flex"
        aria-hidden
      >
        <span className="-rotate-3 text-right">
          {t("home.notePrimary")}
          <span className="block" />
          {t("home.noteSecondary")}
        </span>
        <HandwrittenArrow className="-scale-x-100 -rotate-6" />
      </HandwrittenNote>

      <div className="relative -mx-px py-4">
        <div className="pointer-events-none absolute inset-0 -z-1 grid grid-cols-1 gap-4 max-sm:hidden sm:grid-cols-2">
          <div className="border-r border-line"></div>
          <div className="border-l border-line"></div>
        </div>

        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {allBlocks.slice(0, 4).map((block) => {
            const item = getBlockCopy(t, block.name)

            return (
              <li
                key={block.name}
                className={cn(
                  "max-sm:screen-line-top max-sm:screen-line-bottom",
                  "sm:nth-[2n+1]:screen-line-top sm:nth-[2n+1]:screen-line-bottom"
                )}
              >
                <BlockItem
                  block={block}
                  headingAs="h3"
                  locale={locale}
                  title={
                    block.hasTitleOverride
                      ? block.title
                      : (item?.title ?? block.title)
                  }
                  description={
                    block.hasDescriptionOverride
                      ? block.description
                      : (item?.description ?? block.description)
                  }
                />
              </li>
            )
          })}
        </ul>
      </div>

      <div className="screen-line-top flex justify-center py-4">
        <Button
          className="gap-2 pr-2.5 pl-3"
          variant="eink"
          size="sm"
          nativeButton={false}
          render={<Link href="/blocks" />}
        >
          {t("home.allBlocks")}
          <ArrowRightIcon />
        </Button>
      </div>
    </Panel>
  )
}
