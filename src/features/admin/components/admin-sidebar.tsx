"use client"

import { Link, usePathname } from "@/i18n/navigation"
import { useTranslations } from "next-intl"

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar"
import { BrandMark } from "@/components/brand-mark"

import {
  ADMIN_NAV,
  ADMIN_PAGE_TEXT_ITEM,
  ADMIN_SETTINGS_ITEM,
  findAdminNavItem,
  type AdminNavItem,
} from "../config/nav"
import { CONSOLE_BASE_PATH } from "../lib/paths"
import { AdminUserMenu, type AdminUser } from "./admin-user-menu"

export function AdminSidebar({ user }: { user: AdminUser }) {
  const pathname = usePathname()
  const t = useTranslations("admin")
  const activeHref = findAdminNavItem(pathname)?.href

  return (
    <Sidebar
      collapsible="icon"
      className="border-r-line *:data-[slot=sidebar-inner]:bg-background"
    >
      <SidebarHeader className="h-(--header-height) justify-center border-b border-line px-4 group-data-[collapsible=icon]:px-2">
        <Link
          href={CONSOLE_BASE_PATH}
          className="flex items-center gap-3 group-data-[collapsible=icon]:justify-center"
        >
          <BrandMark className="size-5 shrink-0" />
          <span className="font-mono text-xs tracking-wider text-muted-foreground uppercase group-data-[collapsible=icon]:hidden">
            {t("shell.admin")}
          </span>
        </Link>
      </SidebarHeader>

      <SidebarContent className="gap-0">
        {ADMIN_NAV.map((group, index) => (
          <SidebarGroup key={group.labelKey ?? index}>
            {group.labelKey && (
              <SidebarGroupLabel className="font-mono tracking-wider uppercase">
                {t(group.labelKey)}
              </SidebarGroupLabel>
            )}
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => (
                  <NavItem
                    key={item.href}
                    item={item}
                    isActive={item.href === activeHref}
                  />
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}

        <SidebarGroup className="mt-auto">
          <SidebarGroupContent>
            <SidebarMenu>
              {[ADMIN_PAGE_TEXT_ITEM, ADMIN_SETTINGS_ITEM].map((item) => (
                <NavItem
                  key={item.href}
                  item={item}
                  isActive={item.href === activeHref}
                />
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t border-line">
        <AdminUserMenu user={user} />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  )
}

function NavItem({
  item,
  isActive,
}: {
  item: AdminNavItem
  isActive: boolean
}) {
  const t = useTranslations("admin")
  const Icon = item.icon

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        isActive={isActive}
        tooltip={t(item.titleKey)}
        render={<Link href={item.href} />}
      >
        <Icon />
        <span>{t(item.titleKey)}</span>
      </SidebarMenuButton>
    </SidebarMenuItem>
  )
}
