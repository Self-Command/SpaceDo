"use client"

import { Link, usePathname } from "@/i18n/navigation"
import { ExternalLinkIcon } from "lucide-react"
import { useTranslations } from "next-intl"

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { ThemeToggle } from "@/components/theme-toggle"

import { findAdminNavItem } from "../config/nav"
import { CONSOLE_BASE_PATH } from "../lib/paths"

export function AdminHeader() {
  const pathname = usePathname()
  const t = useTranslations("admin")
  const current = findAdminNavItem(pathname)

  return (
    <header className="sticky top-0 z-10 flex h-(--header-height) shrink-0 items-center gap-2 border-b border-line bg-background px-4">
      <SidebarTrigger className="-ml-1" />
      <Separator
        orientation="vertical"
        className="mr-2 data-vertical:h-4 data-vertical:self-center"
      />

      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink render={<Link href={CONSOLE_BASE_PATH} />}>
              {t("shell.admin")}
            </BreadcrumbLink>
          </BreadcrumbItem>
          {current && current.href !== CONSOLE_BASE_PATH && (
            <>
              <BreadcrumbSeparator />
              <BreadcrumbItem>
                <BreadcrumbPage>{t(current.titleKey)}</BreadcrumbPage>
              </BreadcrumbItem>
            </>
          )}
        </BreadcrumbList>
      </Breadcrumb>

      <div className="ml-auto flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          nativeButton={false}
          render={
            <Link href="/" target="_blank" rel="noopener">
              {t("shell.viewSite")}
              <ExternalLinkIcon />
            </Link>
          }
        />
        <Separator
          orientation="vertical"
          className="data-vertical:h-4 data-vertical:self-center"
        />
        <ThemeToggle />
      </div>
    </header>
  )
}
