import nextDynamic from "next/dynamic"
import { headers } from "next/headers"
import { notFound } from "next/navigation"
import { stripLocalePrefix } from "@/i18n/path"
import { routing } from "@/i18n/routing"
import { hasLocale } from "next-intl"
import { setRequestLocale } from "next-intl/server"

import { isPathEnabled } from "@/config/features"
import { SiteBottomNav } from "@/components/site-bottom-nav"
import { SiteFooterCad } from "@/components/site-footer-cad"
import { SiteHeader } from "@/components/site-header"
import { SwarmCursors } from "@/components/swarm-cursors"
import { getPublicFeatureFlags } from "@/features/content/site-config-content"

const ScrollToTop = nextDynamic(() =>
  import("@/components/scroll-to-top").then((mod) => mod.ScrollToTop)
)

export const dynamic = "force-dynamic"

export default async function AppLayout({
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
  const requestHeaders = await headers()
  const requestPath = requestHeaders.get("x-spacedo-pathname")

  if (requestPath) {
    const { pathname } = stripLocalePrefix(requestPath)
    const features = await getPublicFeatureFlags()
    if (!isPathEnabled(pathname, features)) {
      notFound()
    }
  }

  return (
    // References:
    // - https://base-ui.com/react/overview/quick-start#portals
    // - https://base-ui.com/react/overview/quick-start#ios-26-safari
    <div className="group/layout relative isolate">
      <SiteHeader locale={locale} />
      <main className="max-w-screen overflow-x-clip px-2">{children}</main>
      <SiteFooterCad locale={locale} />
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-50 lg:hidden"
        aria-hidden
      >
        <div className="h-(--fade-bottom-height) bg-linear-to-b from-transparent to-background mask-linear-[to_top,var(--background)_25%,transparent] backdrop-blur-[1px]" />
        <div className="bg-background pb-[env(safe-area-inset-bottom,0)]" />
      </div>
      <SiteBottomNav locale={locale} />
      <ScrollToTop />
      <SwarmCursors />
    </div>
  )
}
