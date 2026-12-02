import { Fragment } from "react"
import dynamic from "next/dynamic"
import { Link } from "@/i18n/navigation"
import { getTranslations } from "next-intl/server"

import { isNavEnabled } from "@/config/features"
import { Separator } from "@/components/ui/separator"
import { LanguageSwitcher } from "@/components/language-switcher"
import { NavDesktop } from "@/components/nav-desktop"
import { NavItemGitHub } from "@/components/nav-item-github"
import { NavMore } from "@/components/nav-more"
import { PixelSignature } from "@/components/pixel-signature"
import { SoundToggle } from "@/components/sound-toggle"
import { ThemeToggle } from "@/components/theme-toggle"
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

const BrandContextMenu = dynamic(
  () => import("@/components/brand-context-menu")
)

const CommandMenu = dynamic(() => import("@/components/command-menu"))

export async function SiteHeader({ locale }: { locale: "zh" | "en" }) {
  const t = await getTranslations({ locale, namespace: "nav" })
  const a11y = await getTranslations({ locale, namespace: "a11y" })
  const [blogDocs, bookmarkPreviews, socialLinks, navigation, features] =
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
  const mainNav = navigation.main
    .filter(({ key }) => isNavEnabled(key, features))
    .map(({ key, href, title }) => ({
      title: title ?? t(key),
      href,
    }))
  const moreNav = navigation.more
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

  const bookmarkPreviewItems: BookmarkPreview[] = sortBookmarksNewestFirst(
    bookmarkPreviews
  ).map((bookmark) => ({
    title: bookmark.title,
    url: bookmark.url,
  }))
  const renderAction = (key: (typeof navigation.actions)[number]["key"]) => {
    switch (key) {
      case "command":
        return (
          <CommandMenu
            docs={docPreviews}
            blocks={blocks}
            bookmarks={bookmarkPreviewItems}
            socialLinks={socialLinks}
            features={features}
            enabledHotkeys
          />
        )
      case "github":
        return <NavItemGitHub locale={locale} />
      case "language":
        return <LanguageSwitcher />
      case "sound":
        return features.sound ? <SoundToggle /> : null
      case "theme":
        return <ThemeToggle />
    }
  }

  return (
    <header className="sticky top-0 z-50 h-(--header-height) max-w-screen overflow-x-clip bg-background px-2 pt-1">
      <div className="screen-line-top screen-line-bottom mx-auto flex h-full items-center gap-2 border-x border-x-line pr-2 pl-4 group-has-data-[slot=layout-wide]/layout:container after:z-1 sm:gap-4 md:max-w-3xl">
        <BrandContextMenu>
          <Link href="/" aria-label={a11y("homeLink")}>
            <PixelSignature className="h-5" />
          </Link>
        </BrandContextMenu>

        <div className="flex-1" />

        <NavDesktop items={mainNav} />
        <NavMore items={moreNav} label={navigation.moreLabel ?? t("more")} />

        <div className="flex items-center max-sm:*:data-[slot=command-menu-trigger]:hidden">
          {navigation.actions.map((action) => (
            <Fragment key={action.key}>
              {action.key === "command" && (
                <Separator
                  orientation="vertical"
                  className="mr-2 max-sm:hidden data-vertical:h-5 data-vertical:self-center"
                />
              )}
              {action.key === "github" && (
                <Separator
                  orientation="vertical"
                  className="mx-2 max-sm:hidden data-vertical:h-5 data-vertical:self-center"
                />
              )}
              {renderAction(action.key)}
              {action.key === "github" && (
                <Separator
                  orientation="vertical"
                  className="mx-2 data-vertical:h-5 data-vertical:self-center"
                />
              )}
            </Fragment>
          ))}
        </div>

        {/* <div className="absolute top-[-3.5px] left-[-4.5px] z-2 flex size-2 border border-line bg-background" /> */}
        {/* <div className="absolute top-[-3.5px] right-[-4.5px] z-2 flex size-2 border border-line bg-background" /> */}
      </div>
    </header>
  )
}
