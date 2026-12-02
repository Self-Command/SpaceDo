"use client"

import React, { useCallback, useEffect, useMemo, useState } from "react"
import { useRouter } from "@/i18n/navigation"
import { copyToClipboardWithEvent } from "@/utils/copy"
import { PenTool03Icon } from "@hugeicons/core-free-icons"
import { HugeiconsIcon } from "@hugeicons/react"
import { useTiks } from "@rexa-developer/tiks/react"
import {
  AwardIcon,
  BookmarkIcon,
  BoxIcon,
  BriefcaseBusinessIcon,
  CornerDownLeftIcon,
  DownloadIcon,
  FileTextIcon,
  GlobeIcon,
  GraduationCapIcon,
  LayersIcon,
  LineChartIcon,
  MessageCircleIcon,
  MonitorIcon,
  MoonStarIcon,
  QuoteIcon,
  RssIcon,
  SunMediumIcon,
  TextInitialIcon,
  TypeIcon,
} from "lucide-react"
import { useTranslations } from "next-intl"
import { useTheme } from "next-themes"
import { useHotkeys } from "react-hotkeys-hook"

import { FEATURES, isPathEnabled, type FeatureFlags } from "@/config/features"
import { trackEvent } from "@/lib/events"
import { useClickSound } from "@/hooks/soundcn/use-click-sound"
import { useMutationObserver } from "@/hooks/use-mutation-observer"
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandShortcut,
} from "@/components/ui/command"
import { toast } from "@/components/ui/toast"
import { getBlockCopy } from "@/features/blocks/lib/block-copy"
import { trackBookmarkClick } from "@/features/bookmark/lib/analytics"
import { getBookmarkExternalHref } from "@/features/bookmark/lib/bookmark-link"
import type { BookmarkPreview } from "@/features/bookmark/types"
import type { DocPreview } from "@/features/doc/types/document"
import { SOCIAL_ICONS } from "@/features/portfolio/components/social-link-icons"
import { SOCIAL_LINKS } from "@/features/portfolio/data/social-links"
import type { SocialLinkData } from "@/features/portfolio/data/types"

import { BrandMark, getMarkSVG } from "./brand-mark"
import { getWordmarkSVG } from "./brand-wordmark"
import {
  FavouriteIcon,
  GridViewIcon,
  NewsIcon,
  ReactIcon,
  SearchIcon,
} from "./icons"
import { Button } from "./ui/button"
import { Kbd, KbdGroup } from "./ui/kbd"

type CommandKind =
  | "command"
  | "page"
  | "link"
  | "component"
  | "block"
  | "bookmark"

type CommandLinkItem = {
  title: string
  href: string
  kind: CommandKind
  icon?: React.ReactElement
  iconImage?: string
  shortcut?: string
  keywords?: string[]
  openInNewTab?: boolean
}

type BlockItem = {
  name: string
  description: string
  categories: string[]
}

const SOCIAL_LINK_TITLES: Record<string, string> = {
  bilibili: "Bilibili",
  github: "GitHub",
  x: "X",
}

export function CommandMenu({
  docs,
  blocks,
  bookmarks,
  socialLinks,
  enabledHotkeys = false,
  features = FEATURES,
}: {
  docs: DocPreview[]
  blocks: BlockItem[]
  bookmarks: BookmarkPreview[]
  socialLinks?: SocialLinkData[]
  enabledHotkeys?: boolean
  features?: FeatureFlags
}) {
  const t = useTranslations("nav")
  const tResume = useTranslations("resume")
  const tCommon = useTranslations("common")
  const tBlocks = useTranslations("blocks")
  const router = useRouter()

  const socialLinkItems = useMemo<CommandLinkItem[]>(() => {
    const items =
      socialLinks ??
      SOCIAL_LINKS.map((item) => ({
        id: `static-${item.name}`,
        platform: item.name,
        handle: item.handle,
        url: item.href,
        sameAs: item.sameAs ?? true,
      }))

    return items.map((item) => ({
      title: SOCIAL_LINK_TITLES[item.platform] ?? item.platform,
      href: item.url,
      kind: "link",
      icon: SOCIAL_ICONS[item.platform as keyof typeof SOCIAL_ICONS] ?? (
        <GlobeIcon />
      ),
      openInNewTab: true,
    }))
  }, [socialLinks])

  const menuLinks = useMemo<CommandLinkItem[]>(() => {
    const items: CommandLinkItem[] = [
      {
        title: t("home"),
        href: "/",
        kind: "page",
        icon: <BrandMark />,
        shortcut: "GH",
      },
      {
        title: t("components"),
        href: "/components",
        kind: "page",
        icon: <ReactIcon />,
        shortcut: "GC",
      },
      {
        title: t("blocks"),
        href: "/blocks",
        kind: "page",
        icon: <GridViewIcon />,
        shortcut: "GB",
      },
      {
        title: t("craft"),
        href: "/craft",
        kind: "page",
        icon: <HugeiconsIcon icon={PenTool03Icon} aria-hidden />,
        shortcut: "GR",
      },
      {
        title: t("blog"),
        href: "/blog",
        kind: "page",
        icon: <NewsIcon />,
        shortcut: "GL",
      },
      {
        title: t("sponsors"),
        href: "/sponsors",
        kind: "page",
        icon: <FavouriteIcon />,
        shortcut: "GS",
      },
      {
        title: t("bookmarks"),
        href: "/bookmarks",
        kind: "page",
        icon: <BookmarkIcon />,
        shortcut: "GM",
      },
      {
        title: t("insights"),
        href: "/insights",
        kind: "page",
        icon: <LineChartIcon />,
        shortcut: "GI",
      },
      {
        title: t("stats"),
        href: "/stats",
        kind: "page",
        icon: <LineChartIcon />,
      },
      {
        title: t("chat"),
        href: "/chat",
        kind: "page",
        icon: <MessageCircleIcon />,
      },
      {
        title: t("testimonials"),
        href: "/testimonials",
        kind: "page",
        icon: <QuoteIcon strokeWidth={1.5} />,
        shortcut: "GT",
      },
    ]

    return items.filter((item) => isPathEnabled(item.href, features))
  }, [features, t])

  const portfolioLinks = useMemo<CommandLinkItem[]>(
    () => [
      {
        title: t("hello"),
        href: "/#hello",
        kind: "page",
        icon: <TextInitialIcon />,
      },
      {
        title: t("stack"),
        href: "/#stack",
        kind: "page",
        icon: <LayersIcon />,
      },
      {
        title: t("experience"),
        href: "/#experience",
        kind: "page",
        icon: <BriefcaseBusinessIcon />,
      },
      {
        title: t("education"),
        href: "/#education",
        kind: "page",
        icon: <GraduationCapIcon />,
      },
      {
        title: t("projects"),
        href: "/#projects",
        kind: "page",
        icon: <BoxIcon />,
      },
      {
        title: t("recognition"),
        href: "/#recognition",
        kind: "page",
        icon: <AwardIcon />,
      },
    ],
    [t]
  )

  const otherLinkItems = useMemo<CommandLinkItem[]>(
    () => [
      ...(features.resume
        ? [
            {
              title: tResume("open"),
              href: "/resume",
              kind: "page" as const,
              icon: <FileTextIcon />,
            },
          ]
        : []),
      {
        title: t("downloadVCard"),
        href: "/vcard",
        kind: "command",
        icon: <DownloadIcon />,
      },
      {
        title: t("llms"),
        href: "/llms.txt",
        kind: "link",
        icon: <FileTextIcon />,
        openInNewTab: true,
      },
      {
        title: t("rssFeed"),
        href: "/rss",
        kind: "link",
        icon: <RssIcon />,
        openInNewTab: true,
      },
    ],
    [features, t, tResume]
  )

  const { setTheme } = useTheme()

  const [open, setOpen] = useState(false)

  const [selectedCommandKind, setSelectedCommandKind] =
    useState<CommandKind | null>(null)

  const [click] = useClickSound()

  const { success: tiksSuccess } = useTiks()

  useHotkeys(
    "mod+k, slash",
    (e) => {
      e.preventDefault()

      setOpen((open) => {
        if (!open) {
          trackEvent({
            name: "open_command_menu",
            properties: {
              method: "keyboard",
              key: e.key === "/" ? "/" : e.metaKey ? "cmd+k" : "ctrl+k",
            },
          })
        }
        return !open
      })
    },
    { enabled: enabledHotkeys }
  )

  const handleOpenLink = useCallback(
    (href: string, openInNewTab = false) => {
      setOpen(false)

      trackEvent({
        name: "command_menu_action",
        properties: {
          action: "navigate",
          href: href,
          open_in_new_tab: openInNewTab,
        },
      })

      if (openInNewTab) {
        window.open(href, "_blank", "noopener")
      } else {
        router.push(href)
      }
    },
    [router]
  )

  const handleCopyText = useCallback(
    (text: string, message: string) => {
      setOpen(false)
      copyToClipboardWithEvent(text, {
        name: "command_menu_action",
        properties: {
          action: "copy",
          text: text,
        },
      })
      toast.add({ type: "success", title: message })
      tiksSuccess()
    },
    [tiksSuccess]
  )

  const createThemeHandler = useCallback(
    (theme: "light" | "dark" | "system") => () => {
      click()
      setOpen(false)

      trackEvent({
        name: "command_menu_action",
        properties: {
          action: "change_theme",
          theme: theme,
        },
      })

      setTheme(theme)
    },
    [click, setTheme]
  )

  const components = useMemo(
    () =>
      docs
        .filter((doc) => doc.category === "components")
        .sort((a, b) =>
          a.title.localeCompare(b.title, "en", {
            sensitivity: "base",
          })
        ),
    [docs]
  )

  const componentsGroup = useMemo(() => {
    if (!features.components || !components || components.length === 0) {
      return null
    }

    return (
      <CommandGroup heading={t("components")}>
        {components.map((component) => {
          return (
            <CommandMenuItem
              key={component.slug}
              keywords={["component"]}
              onHighlight={() => {
                setSelectedCommandKind("component")
              }}
              onSelect={() => {
                handleOpenLink(`/components/${component.slug}`)
              }}
            >
              <ReactIcon />
              <p className="line-clamp-1">{component.title}</p>
            </CommandMenuItem>
          )
        })}
      </CommandGroup>
    )
  }, [components, features.components, handleOpenLink, t])

  const blocksGroup = useMemo(() => {
    if (!features.blocks || !blocks || blocks.length === 0) {
      return null
    }

    return (
      <CommandGroup heading={tBlocks("page.title")}>
        {blocks.map((block) => {
          const item = getBlockCopy(tBlocks, block.name)

          return (
            <CommandMenuItem
              key={block.name}
              keywords={["block", item?.title ?? "", item?.description ?? ""]}
              onHighlight={() => {
                setSelectedCommandKind("block")
              }}
              onSelect={() => {
                handleOpenLink(`/blocks/${block.categories[0]}/${block.name}`)
              }}
            >
              <GridViewIcon />
              <p className="line-clamp-1">{item?.title ?? block.description}</p>
              <span className="ml-auto font-mono text-xs font-normal text-muted-foreground tabular-nums max-sm:hidden">
                {block.name}
              </span>
            </CommandMenuItem>
          )
        })}
      </CommandGroup>
    )
  }, [blocks, features.blocks, handleOpenLink, tBlocks])

  const blogLinks = useMemo(
    () =>
      features.blog
        ? docs
            .filter((doc) => doc.category === "blog")
            .map<CommandLinkItem>((doc) => ({
              title: doc.title,
              href: `/blog/${doc.slug}`,
              kind: "page",
              keywords: ["blog"],
            }))
        : [],
    [docs, features.blog]
  )

  const bookmarksGroup = useMemo(() => {
    if (!features.bookmarks || !bookmarks || bookmarks.length === 0) {
      return null
    }

    return (
      <CommandGroup heading={t("bookmarks")}>
        {bookmarks.map((bookmark) => {
          return (
            <CommandMenuItem
              key={bookmark.url}
              keywords={["bookmark"]}
              onHighlight={() => {
                setSelectedCommandKind("bookmark")
              }}
              onSelect={() => {
                trackBookmarkClick({
                  url: bookmark.url,
                  surface: "palette",
                })

                handleOpenLink(getBookmarkExternalHref(bookmark.url), true)
              }}
            >
              <BookmarkIcon />
              <p className="line-clamp-1">{bookmark.title}</p>
            </CommandMenuItem>
          )
        })}
      </CommandGroup>
    )
  }, [bookmarks, features.bookmarks, handleOpenLink, t])

  const handleLinkHighlight = useCallback((link: CommandLinkItem) => {
    setSelectedCommandKind(link.kind)
  }, [])

  const handleCommandHighlight = useCallback(() => {
    setSelectedCommandKind("command")
  }, [])

  return (
    <>
      <CommandMenuTrigger
        onClick={() => {
          setOpen(true)
          trackEvent({
            name: "open_command_menu",
            properties: {
              method: "click",
            },
          })
        }}
      />

      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title={t("commandDialogTitle")}
        description={t("commandDialogDescription")}
      >
        <CommandMenuInput />

        <div className="rounded-xl bg-background ring-1 ring-border">
          <CommandList className="min-h-80 scroll-fade scroll-py-(--scroll-fade-size) scroll-fade-10">
            <CommandEmpty>{tCommon("noResults")}</CommandEmpty>

            <CommandLinkGroup
              heading={t("menu")}
              links={menuLinks}
              onLinkHighlight={handleLinkHighlight}
              onLinkSelect={handleOpenLink}
            />

            <CommandLinkGroup
              heading={t("portfolio")}
              links={portfolioLinks}
              onLinkHighlight={handleLinkHighlight}
              onLinkSelect={handleOpenLink}
            />

            {componentsGroup}

            {blocksGroup}

            <CommandLinkGroup
              heading={t("blog")}
              links={blogLinks}
              fallbackIcon={<NewsIcon />}
              onLinkHighlight={handleLinkHighlight}
              onLinkSelect={handleOpenLink}
            />

            {bookmarksGroup}

            <CommandLinkGroup
              heading={t("socialLinks")}
              links={socialLinkItems}
              onLinkHighlight={handleLinkHighlight}
              onLinkSelect={handleOpenLink}
            />

            <CommandGroup heading={t("brandAssets")}>
              <CommandMenuItem
                onHighlight={handleCommandHighlight}
                onSelect={() => {
                  handleCopyText(getMarkSVG(), t("markCopied"))
                }}
              >
                <BrandMark />
                {t("copyMark")}
              </CommandMenuItem>

              <CommandMenuItem
                onHighlight={handleCommandHighlight}
                onSelect={() => {
                  handleCopyText(getWordmarkSVG(), t("logotypeCopied"))
                }}
              >
                <TypeIcon />
                {t("copyLogotype")}
              </CommandMenuItem>
            </CommandGroup>

            <CommandGroup heading={t("theme")}>
              <CommandMenuItem
                keywords={["theme"]}
                onHighlight={handleCommandHighlight}
                onSelect={createThemeHandler("light")}
              >
                <SunMediumIcon />
                {t("light")}
              </CommandMenuItem>
              <CommandMenuItem
                keywords={["theme"]}
                onHighlight={handleCommandHighlight}
                onSelect={createThemeHandler("dark")}
              >
                <MoonStarIcon />
                {t("dark")}
              </CommandMenuItem>
              <CommandMenuItem
                keywords={["theme"]}
                onHighlight={handleCommandHighlight}
                onSelect={createThemeHandler("system")}
              >
                <MonitorIcon />
                {t("system")}
              </CommandMenuItem>
            </CommandGroup>

            <CommandLinkGroup
              heading={t("other")}
              links={otherLinkItems}
              onLinkHighlight={handleLinkHighlight}
              onLinkSelect={handleOpenLink}
            />
          </CommandList>
        </div>

        <CommandMenuFooter selectedCommandKind={selectedCommandKind} />
      </CommandDialog>
    </>
  )
}

export default CommandMenu

function CommandMenuTrigger({ ...props }: React.ComponentProps<typeof Button>) {
  const t = useTranslations("common")

  return (
    <Button
      data-slot="command-menu-trigger"
      className="gap-1.5 border-none px-1.5 text-muted-foreground will-change-[scale] select-none"
      variant="ghost"
      size="sm"
      {...props}
    >
      <SearchIcon />

      <span className="font-sans text-sm/4 font-medium sm:sr-only">
        {t("search")}
      </span>

      {/* Tablets rarely have a keyboard, and the header has no room for the
      hint until md. */}
      <KbdGroup className="hidden gap-0.75 md:in-[.os-macos_&]:flex">
        <Kbd className="w-5 min-w-auto">⌘</Kbd>
        <Kbd className="w-5 min-w-auto">K</Kbd>
      </KbdGroup>

      <KbdGroup className="hidden gap-0.75 md:not-[.os-macos_&]:flex">
        <Kbd>Ctrl</Kbd>
        <Kbd className="w-5 min-w-auto">K</Kbd>
      </KbdGroup>
    </Button>
  )
}

function CommandMenuInput() {
  const t = useTranslations("common")
  const [searchValue, setSearchValue] = useState("")

  useEffect(() => {
    if (searchValue.length >= 2) {
      const timeoutId = setTimeout(() => {
        trackEvent({
          name: "command_menu_search",
          properties: {
            query: searchValue,
            query_length: searchValue.length,
          },
        })
      }, 500)

      return () => clearTimeout(timeoutId)
    }
  }, [searchValue])

  return (
    <CommandInput
      placeholder={t("searchPlaceholder")}
      value={searchValue}
      onValueChange={setSearchValue}
    />
  )
}

function CommandMenuItem({
  children,
  onHighlight,
  ...props
}: React.ComponentProps<typeof CommandItem> & {
  onHighlight?: () => void
  "data-selected"?: string
  "aria-selected"?: string
}) {
  const ref = React.useRef<HTMLDivElement>(null)

  useMutationObserver(ref, (mutations) => {
    mutations.forEach((mutation) => {
      if (
        mutation.type === "attributes" &&
        mutation.attributeName === "aria-selected" &&
        ref.current?.getAttribute("aria-selected") === "true"
      ) {
        onHighlight?.()
      }
    })
  })

  return (
    <CommandItem ref={ref} {...props}>
      {children}
    </CommandItem>
  )
}

function CommandLinkGroup({
  heading,
  links,
  fallbackIcon,
  onLinkHighlight,
  onLinkSelect,
}: {
  heading: string
  links: CommandLinkItem[]
  fallbackIcon?: React.ReactElement
  onLinkHighlight: (link: CommandLinkItem) => void
  onLinkSelect: (href: string, openInNewTab?: boolean) => void
}) {
  return (
    <CommandGroup heading={heading}>
      {links.map((link) => {
        const icon = link?.icon ?? fallbackIcon ?? <React.Fragment />

        return (
          <CommandMenuItem
            key={link.href}
            keywords={link.keywords}
            onHighlight={() => onLinkHighlight(link)}
            onSelect={() => onLinkSelect(link.href, link.openInNewTab)}
          >
            {link?.iconImage ? (
              <img
                className="size-4 rounded-sm"
                src={link.iconImage}
                alt={link.title}
              />
            ) : (
              icon
            )}

            <p className="line-clamp-1">{link.title}</p>

            {link.shortcut && (
              <CommandShortcut className="font-mono tracking-[0.2em] max-sm:hidden">
                {link.shortcut}
              </CommandShortcut>
            )}
          </CommandMenuItem>
        )
      })}
    </CommandGroup>
  )
}

const ENTER_ACTION_LABEL_KEYS = {
  command: "enterAction.runCommand",
  page: "enterAction.goToPage",
  link: "enterAction.openLink",
  component: "enterAction.goToComponent",
  block: "enterAction.goToBlock",
  bookmark: "enterAction.openBookmark",
} as const

function CommandMenuFooter({
  selectedCommandKind,
}: {
  selectedCommandKind: CommandKind | null
}) {
  const t = useTranslations("nav")

  return (
    <>
      <div className="flex h-10" />

      <div className="absolute inset-x-0 bottom-0 flex h-10 items-center justify-between gap-2 rounded-b-2xl px-4 text-xs font-medium">
        <BrandMark className="size-6 text-muted-foreground" />

        <div className="flex items-center gap-2 max-sm:hidden">
          <span>
            {t(ENTER_ACTION_LABEL_KEYS[selectedCommandKind ?? "page"])}
          </span>
          <Kbd>
            <CornerDownLeftIcon />
          </Kbd>
        </div>
      </div>
    </>
  )
}
