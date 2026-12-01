"use client"

import { Link } from "@/i18n/navigation"
import { copyText } from "@/utils/copy"
import { useTiks } from "@rexa-developer/tiks/react"
import { ArrowUpRight, Type } from "lucide-react"
import { useTranslations } from "next-intl"

import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
import { toast } from "@/components/ui/toast"

import { BrandMark, getMarkSVG } from "./brand-mark"
import { getWordmarkSVG } from "./brand-wordmark"

export function BrandContextMenu({ children }: { children: React.ReactNode }) {
  const t = useTranslations("common")
  const { success } = useTiks()

  return (
    <ContextMenu>
      <ContextMenuTrigger>{children}</ContextMenuTrigger>

      <ContextMenuContent className="w-fit">
        <ContextMenuItem render={<Link href="/" target="_blank" />}>
          <ArrowUpRight />
          {t("openInNewTab")}
        </ContextMenuItem>

        <ContextMenuSeparator />

        <ContextMenuItem
          onClick={() => {
            copyText(getMarkSVG())
            toast.add({ type: "success", title: t("markCopied") })
            success()
          }}
        >
          <BrandMark />
          {t("copyMark")}
        </ContextMenuItem>

        <ContextMenuItem
          onClick={() => {
            copyText(getWordmarkSVG())
            toast.add({ type: "success", title: t("logotypeCopied") })
            success()
          }}
        >
          <Type />
          {t("copyLogotype")}
        </ContextMenuItem>

        <ContextMenuSeparator />
      </ContextMenuContent>
    </ContextMenu>
  )
}

export default BrandContextMenu
