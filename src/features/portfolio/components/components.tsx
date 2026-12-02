import type { Route } from "next"
import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"
import { getLocale, getTranslations } from "next-intl/server"

import { imageFitStyle } from "@/config/image-fit"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  ComponentItem,
  ComponentItemDot,
  ComponentItemTitle,
} from "@/app/[locale]/(app)/(pages)/components/component-item"
import { getPublicComponentDocs } from "@/features/content/registry-content"

import { HandwrittenArrow, HandwrittenNote } from "./handwritten-note"
import { Panel, PanelHeader, PanelTitle, PanelTitleSup } from "./panel"
import { PanelTitleCopy } from "./panel-title-copy"

const ID = "components"

export async function Components() {
  const locale = await getLocale()
  const nav = await getTranslations("nav")
  const home = await getTranslations("home")
  const components = await getPublicComponentDocs(locale)

  return (
    <Panel id={ID}>
      <PanelHeader>
        <PanelTitle>
          <a href={`#${ID}`}>{nav("components")}</a>
          <PanelTitleSup>({components.length})</PanelTitleSup>
          <PanelTitleCopy id={ID} />
        </PanelTitle>
      </PanelHeader>

      <HandwrittenNote
        className="top-4 left-full ml-3 hidden w-36 flex-col items-start xl:flex"
        aria-hidden
      >
        <span className="-rotate-3">
          {home("components.freeToCopy")}
          <span className="block" />
          {home("components.yoursToKeep")}
        </span>
        <HandwrittenArrow className="mt-2 -rotate-3" />
      </HandwrittenNote>

      <div className="relative">
        <div className="pointer-events-none absolute inset-0 -z-1 grid grid-cols-1 max-sm:hidden sm:grid-cols-2 md:grid-cols-3">
          <div className="border-r border-line" />
          <div className="border-r border-line max-md:hidden" />
        </div>

        <ul className="grid grid-cols-1 overflow-x-clip sm:grid-cols-2 md:grid-cols-3">
          {components.slice(0, 9).map((c) => (
            <li
              key={c.slug}
              className={cn(
                "max-sm:screen-line-bottom",
                "sm:max-md:nth-[2n+1]:screen-line-bottom",
                "md:nth-[3n+1]:screen-line-bottom"
              )}
            >
              <ComponentItem
                href={(c.overrideHref ?? `/components/${c.slug}`) as Route}
              >
                {c.overridePreviewUrl && (
                  <img
                    src={c.overridePreviewUrl}
                    alt=""
                    className="size-8 shrink-0 rounded-md border border-line bg-muted"
                    style={imageFitStyle("componentPreview")}
                  />
                )}
                <ComponentItemTitle as="h3">
                  {c.metadata.title}
                </ComponentItemTitle>
                {(c.metadata.new || c.metadata.updated) && (
                  <ComponentItemDot type={c.metadata.new ? "new" : "updated"} />
                )}
              </ComponentItem>
            </li>
          ))}
        </ul>
      </div>

      <div className="screen-line-top -mt-px flex justify-center py-4">
        <Button
          className="gap-2 pr-2.5 pl-3"
          variant="eink"
          size="sm"
          nativeButton={false}
          render={<Link href="/components" />}
        >
          {home("components.allComponents")}
          <ArrowRightIcon />
        </Button>
      </div>
    </Panel>
  )
}
