import type { LucideIcon } from "lucide-react"
import {
  AtSignIcon,
  BookmarkIcon,
  BotIcon,
  BriefcaseBusinessIcon,
  ChartSplineIcon,
  FileTextIcon,
  FileUserIcon,
  FolderGit2Icon,
  GraduationCapIcon,
  ImageIcon,
  LayersIcon,
  LayoutDashboardIcon,
  MessageCircleIcon,
  SettingsIcon,
  SlidersHorizontalIcon,
  SparklesIcon,
  TypeIcon,
  UserRoundIcon,
} from "lucide-react"

import {
  CONSOLE_BASE_PATH,
  consolePathname,
  type ConsoleHref,
} from "../lib/paths"

export type AdminNavKey =
  | "nav.overview"
  | "nav.blog"
  | "nav.bookmarks"
  | "nav.profile"
  | "nav.socialLinks"
  | "nav.experience"
  | "nav.education"
  | "nav.projects"
  | "nav.techStack"
  | "nav.marketing"
  | "nav.resume"
  | "nav.analytics"
  | "nav.chat"
  | "nav.siteConfig"
  | "nav.aiProvider"
  | "nav.media"
  | "nav.pageText"
  | "nav.settings"

export type AdminNavDescriptionKey =
  | "nav.overviewDescription"
  | "nav.blogDescription"
  | "nav.bookmarksDescription"
  | "nav.profileDescription"
  | "nav.socialLinksDescription"
  | "nav.experienceDescription"
  | "nav.educationDescription"
  | "nav.projectsDescription"
  | "nav.techStackDescription"
  | "nav.marketingDescription"
  | "nav.resumeDescription"
  | "nav.analyticsDescription"
  | "nav.chatDescription"
  | "nav.siteConfigDescription"
  | "nav.aiProviderDescription"
  | "nav.mediaDescription"
  | "nav.pageTextDescription"
  | "nav.settingsDescription"

export type AdminNavItem = {
  titleKey: AdminNavKey
  descriptionKey: AdminNavDescriptionKey
  href: ConsoleHref
  icon: LucideIcon
}

export type AdminNavGroup = {
  labelKey?:
    | "nav.groups.content"
    | "nav.groups.profile"
    | "nav.groups.career"
    | "nav.groups.library"
    | "nav.groups.system"
  items: AdminNavItem[]
}

export const ADMIN_NAV: AdminNavGroup[] = [
  {
    items: [
      {
        titleKey: "nav.overview",
        descriptionKey: "nav.overviewDescription",
        href: CONSOLE_BASE_PATH,
        icon: LayoutDashboardIcon,
      },
    ],
  },
  {
    labelKey: "nav.groups.content",
    items: [
      {
        titleKey: "nav.blog",
        descriptionKey: "nav.blogDescription",
        href: "/console/blog",
        icon: FileTextIcon,
      },
      {
        titleKey: "nav.bookmarks",
        descriptionKey: "nav.bookmarksDescription",
        href: "/console/bookmarks",
        icon: BookmarkIcon,
      },
      {
        titleKey: "nav.marketing",
        descriptionKey: "nav.marketingDescription",
        href: "/console/marketing",
        icon: SparklesIcon,
      },
    ],
  },
  {
    labelKey: "nav.groups.profile",
    items: [
      {
        titleKey: "nav.profile",
        descriptionKey: "nav.profileDescription",
        href: "/console/profile",
        icon: UserRoundIcon,
      },
      {
        titleKey: "nav.socialLinks",
        descriptionKey: "nav.socialLinksDescription",
        href: "/console/social-links",
        icon: AtSignIcon,
      },
    ],
  },
  {
    labelKey: "nav.groups.career",
    items: [
      {
        titleKey: "nav.experience",
        descriptionKey: "nav.experienceDescription",
        href: "/console/experience",
        icon: BriefcaseBusinessIcon,
      },
      {
        titleKey: "nav.education",
        descriptionKey: "nav.educationDescription",
        href: "/console/education",
        icon: GraduationCapIcon,
      },
      {
        titleKey: "nav.projects",
        descriptionKey: "nav.projectsDescription",
        href: "/console/projects",
        icon: FolderGit2Icon,
      },
      {
        titleKey: "nav.techStack",
        descriptionKey: "nav.techStackDescription",
        href: "/console/tech-stack",
        icon: LayersIcon,
      },
    ],
  },
  {
    labelKey: "nav.groups.library",
    items: [
      {
        titleKey: "nav.media",
        descriptionKey: "nav.mediaDescription",
        href: "/console/media",
        icon: ImageIcon,
      },
    ],
  },
  {
    labelKey: "nav.groups.system",
    items: [
      {
        titleKey: "nav.resume",
        descriptionKey: "nav.resumeDescription",
        href: "/console/resume",
        icon: FileUserIcon,
      },
      {
        titleKey: "nav.analytics",
        descriptionKey: "nav.analyticsDescription",
        href: "/console/analytics",
        icon: ChartSplineIcon,
      },
      {
        titleKey: "nav.chat",
        descriptionKey: "nav.chatDescription",
        href: "/console/chat",
        icon: MessageCircleIcon,
      },
      {
        titleKey: "nav.siteConfig",
        descriptionKey: "nav.siteConfigDescription",
        href: "/console/site-config",
        icon: SlidersHorizontalIcon,
      },
      {
        titleKey: "nav.aiProvider",
        descriptionKey: "nav.aiProviderDescription",
        href: "/console/ai-provider",
        icon: BotIcon,
      },
    ],
  },
]

export const ADMIN_PAGE_TEXT_ITEM: AdminNavItem = {
  titleKey: "nav.pageText",
  descriptionKey: "nav.pageTextDescription",
  href: "/console/page-text",
  icon: TypeIcon,
}

export const ADMIN_SETTINGS_ITEM: AdminNavItem = {
  titleKey: "nav.settings",
  descriptionKey: "nav.settingsDescription",
  href: "/console/settings",
  icon: SettingsIcon,
}

export const ADMIN_NAV_ITEMS = [
  ...ADMIN_NAV.flatMap((group) => group.items),
  ADMIN_PAGE_TEXT_ITEM,
  ADMIN_SETTINGS_ITEM,
]

export function findAdminNavItem(pathname: string) {
  const normalized = consolePathname(pathname)

  return [...ADMIN_NAV_ITEMS]
    .sort((a, b) => b.href.length - a.href.length)
    .find((item) =>
      item.href === CONSOLE_BASE_PATH
        ? normalized === CONSOLE_BASE_PATH
        : normalized === item.href || normalized.startsWith(`${item.href}/`)
    )
}
