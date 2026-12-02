import dynamic from "next/dynamic"
import { getTranslations } from "next-intl/server"

import { isNavEnabled } from "@/config/features"
import { cn } from "@/lib/utils"
import { Separator } from "@/components/ui/separator"
import blocks from "@/registry/__blocks__.json"
import { sortBookmarksNewestFirst } from "@/features/bookmark/lib/sort"
import type { BookmarkPreview } from "@/features/bookmark/types"
import {
  getPublicBlogPosts,
  getPublicBookmarks,
  getPublicSocialLinks,
} from "@/features/content/public-content"
import {
  getPublicFeatureFlags,
  getPublicNavigation,
} from "@/features/content/site-config-content"
import { getAllDocs } from "@/features/doc/data/documents"
import type { DocPreview } from "@/features/doc/types/document"

const CommandMenu = dynamic(() => import("@/components/command-menu"))
const NavMobile = dynamic(() => import("@/components/nav-mobile"))

export async function SiteBottomNav({ locale }: { locale: "zh" | "en" }) {
  const t = await getTranslations({ locale, namespace: "nav" })
  const [blogDocs, bookmarkItems, socialLinks, navigation, features] =
    await Promise.all([
      getPublicBlogPosts(locale),
      getPublicBookmarks(locale),
      getPublicSocialLinks(),
      getPublicNavigation(locale),
      getPublicFeatureFlags(),
    ])
  const docs = [
    ...getAllDocs(locale).filter(
      (doc) => doc.metadata.category === "components"
    ),
    ...blogDocs,
  ]
  const mobileNav = navigation.mobile
    .filter(({ key }) => isNavEnabled(key, features))
    .map(({ key, href, title }) => ({
      title: title ?? t(key),
      href,
    }))

  // Minimize data serialized to client component - only send necessary fields
  const docPreviews: DocPreview[] = docs.map((doc) => ({
    slug: doc.slug,
    title: doc.metadata.title,
    category: doc.metadata.category,
  }))

  const bookmarkPreviews: BookmarkPreview[] = sortBookmarksNewestFirst(
    bookmarkItems
  ).map((bookmark) => ({
    title: bookmark.title,
    url: bookmark.url,
  }))

  return (
    <div
      className={cn(
        "fixed! bottom-[calc(--spacing(2)+env(safe-area-inset-bottom,0))] left-1/2 z-50 flex w-fit -translate-x-1/2 items-center bg-popover py-1 pr-1 pl-2.5 shadow-md ring ring-foreground sm:hidden dark:ring-muted-foreground",
        "*:data-[slot=command-menu-trigger]:min-w-20 *:data-[slot=command-menu-trigger]:gap-2 *:data-[slot=command-menu-trigger]:rounded-none *:data-[slot=command-menu-trigger]:border-none *:data-[slot=command-menu-trigger]:bg-transparent *:data-[slot=command-menu-trigger]:px-0 *:data-[slot=command-menu-trigger]:hover:bg-transparent *:data-[slot=command-menu-trigger]:active:scale-none"
      )}
    >
      <CommandMenu
        docs={docPreviews}
        blocks={blocks}
        bookmarks={bookmarkPreviews}
        socialLinks={socialLinks}
        features={features}
      />
      <Separator
        orientation="vertical"
        className="mr-1 ml-2.5 data-vertical:h-6 data-vertical:self-center"
      />
      <NavMobile items={mobileNav} />
    </div>
  )
}
