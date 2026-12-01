import { notFound } from "next/navigation"
import { messages } from "@/i18n/messages"
import { routing } from "@/i18n/routing"
import { hasLocale } from "next-intl"
import { setRequestLocale } from "next-intl/server"

import type { NavItem } from "@/types/nav"
import { blockCategories } from "@/config/registry"
import {
  PageHeading,
  PageHeadingTagline,
  PageHeadingTitle,
} from "@/components/page-heading"

import { BlocksNav } from "./blocks-nav"

export default async function BlocksLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale: requestedLocale } = await params

  if (!hasLocale(routing.locales, requestedLocale)) {
    notFound()
  }

  const locale = requestedLocale
  setRequestLocale(locale)
  const copy = messages[locale].blocks
  const navItems: NavItem[] = [
    { href: "/blocks", title: copy.all },
    ...blockCategories.map((category) => ({
      href: `/blocks/${category.name}`,
      title:
        copy.categories[category.name as keyof typeof copy.categories] ??
        category.title,
    })),
  ]

  return (
    <>
      <PageHeading>
        <PageHeadingTagline>{copy.page.title}</PageHeadingTagline>
        <PageHeadingTitle>{copy.page.description}</PageHeadingTitle>
      </PageHeading>

      <div className="flex h-4" />

      <div className="screen-line-bottom flex h-px" />

      <BlocksNav items={navItems} />

      <div className="screen-line-top screen-line-bottom before:z-1">
        <div className="stripe-divider" />
      </div>

      {children}

      <div className="screen-line-bottom h-px" />

      <div className="p-2">
        <div className="relative border border-line p-4">
          <p className="font-mono text-sm text-muted-foreground">
            {copy.moreOnTheWay}
          </p>

          <div className="*:absolute *:flex *:size-2 *:border *:bg-background dark:*:border-line">
            <div className="top-[-4.5px] left-[-4.5px]" />
            <div className="bottom-[-4.5px] left-[-4.5px]" />
            <div className="top-[-4.5px] right-[-4.5px]" />
            <div className="right-[-4.5px] bottom-[-4.5px]" />
          </div>
        </div>
      </div>
    </>
  )
}
