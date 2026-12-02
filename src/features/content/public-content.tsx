import "server-only"

import { cache } from "react"
import { getDb, schema } from "@/db"
import { DEFAULT_LOCALE, type Locale } from "@/i18n/config"
import { messages } from "@/i18n/messages"
import type { AppLocale } from "@/i18n/routing"
import { eq } from "drizzle-orm"

import { hasDatabaseUrl } from "@/lib/env"
import {
  getPublishedPost,
  getPublishedPosts,
} from "@/features/blog/data/queries"
import { BOOKMARKS } from "@/features/bookmark/data"
import type { Bookmark } from "@/features/bookmark/types"
import { getBlogPosts } from "@/features/doc/data/documents"
import type { Doc } from "@/features/doc/types/document"
import { getPageSeo } from "@/features/page-text/data/queries"
import type {
  SeoPageId,
  SeoTemplate,
  SeoVariables,
} from "@/features/page-text/lib/pages"
import { EDUCATION } from "@/features/portfolio/data/education"
import { EXPERIENCES } from "@/features/portfolio/data/experiences"
import { PROJECTS } from "@/features/portfolio/data/projects"
import {
  getBookmarks,
  getEducation,
  getExperiences,
  getProfile,
  getProjects,
  getSiteSettings,
  getSocialLinks,
  getTechStack,
} from "@/features/portfolio/data/queries"
import { SOCIAL } from "@/features/portfolio/data/social-links"
import { TECH_STACK } from "@/features/portfolio/data/tech-stack"
import type {
  SiteSettingsData,
  SocialLinkData,
} from "@/features/portfolio/data/types"
import { USER } from "@/features/portfolio/data/user"
import type { Education } from "@/features/portfolio/types/education"
import type { Experience } from "@/features/portfolio/types/experiences"
import type { Project } from "@/features/portfolio/types/projects"
import type { TechStack } from "@/features/portfolio/types/tech-stack"
import type { User } from "@/features/portfolio/types/user"

import {
  mapBookmarks,
  mapEducation,
  mapExperiences,
  mapPostDetail,
  mapPostSummary,
  mapProfile,
  mapProjects,
  mapTechStack,
} from "./db-mappers"

export type PublicContentSnapshot = {
  profile: User
  socialLinks: SocialLinkData[]
  experiences: Experience[]
  education: Education[]
  projects: Project[]
  techStack: TechStack[]
  bookmarks: Bookmark[]
  homeSections: SiteSettingsData["homeSections"]
}

type ContentSource = "ready" | "unconfigured" | "unseeded" | "unavailable"

const getContentSource = cache(async (): Promise<ContentSource> => {
  if (!hasDatabaseUrl()) return "unconfigured"

  try {
    const [row] = await getDb()
      .select({ seededAt: schema.siteSettings.contentSeededAt })
      .from(schema.siteSettings)
      .where(eq(schema.siteSettings.id, 1))
      .limit(1)

    return row?.seededAt ? "ready" : "unseeded"
  } catch {
    return "unavailable"
  }
})

function resolveLocale(locale?: AppLocale): Locale {
  return locale ?? DEFAULT_LOCALE
}

function localizedProfile(locale: Locale): User {
  const copy = messages[locale].portfolio.user

  return {
    ...USER,
    bio: copy.bio,
    taglines: [copy.tagline1, copy.tagline2, copy.tagline3],
    address: copy.address,
    about: copy.about,
    jobTitle: copy.jobTitle,
  }
}

function staticSocialLinks(): SocialLinkData[] {
  return Object.entries(SOCIAL).map(([platform, link]) => ({
    id: `static-${platform}`,
    platform,
    handle: link.handle,
    url: link.href,
    sameAs: "sameAs" in link ? (link.sameAs ?? true) : true,
  }))
}

export async function getPublicProfile(locale?: AppLocale): Promise<User> {
  const resolved = resolveLocale(locale)
  const fallback = localizedProfile(resolved)

  if ((await getContentSource()) !== "ready") return fallback

  try {
    return mapProfile(await getProfile(), resolved, fallback)
  } catch {
    return fallback
  }
}

export async function getPublicSocialLinks(): Promise<SocialLinkData[]> {
  if ((await getContentSource()) !== "ready") return staticSocialLinks()

  try {
    return await getSocialLinks()
  } catch {
    return staticSocialLinks()
  }
}

export async function getPublicExperiences(
  locale?: AppLocale
): Promise<Experience[]> {
  const resolved = resolveLocale(locale)

  if ((await getContentSource()) !== "ready") return EXPERIENCES

  try {
    return mapExperiences(await getExperiences(), resolved)
  } catch {
    return EXPERIENCES
  }
}

export async function getPublicEducation(
  locale?: AppLocale
): Promise<Education[]> {
  void locale

  if ((await getContentSource()) !== "ready") return EDUCATION

  try {
    return mapEducation(await getEducation())
  } catch {
    return EDUCATION
  }
}

export async function getPublicProjects(
  locale?: AppLocale
): Promise<Project[]> {
  const resolved = resolveLocale(locale)

  if ((await getContentSource()) !== "ready") return PROJECTS

  try {
    return mapProjects(await getProjects(), resolved)
  } catch {
    return PROJECTS
  }
}

export async function getPublicTechStack(
  locale?: AppLocale
): Promise<TechStack[]> {
  void locale

  if ((await getContentSource()) !== "ready") return TECH_STACK

  try {
    return mapTechStack(await getTechStack())
  } catch {
    return TECH_STACK
  }
}

export async function getPublicBookmarks(
  locale?: AppLocale
): Promise<Bookmark[]> {
  void locale

  if ((await getContentSource()) !== "ready") return BOOKMARKS

  try {
    return mapBookmarks(await getBookmarks())
  } catch {
    return BOOKMARKS
  }
}

export async function getPublicSiteSettings(): Promise<SiteSettingsData> {
  if ((await getContentSource()) !== "ready") {
    return {
      homeSections: {},
      siteSeo: {},
    }
  }

  try {
    return await getSiteSettings()
  } catch {
    return {
      homeSections: {},
      siteSeo: {},
    }
  }
}

export async function getPublicContentSnapshot(
  locale?: AppLocale
): Promise<PublicContentSnapshot> {
  const databaseReady = (await getContentSource()) === "ready"
  const [
    profile,
    socialLinks,
    experiences,
    education,
    projects,
    techStack,
    bookmarks,
    settings,
  ] = await Promise.all([
    getPublicProfile(locale),
    getPublicSocialLinks(),
    getPublicExperiences(locale),
    getPublicEducation(locale),
    getPublicProjects(locale),
    getPublicTechStack(locale),
    getPublicBookmarks(locale),
    getPublicSiteSettings(),
  ])
  const databaseJobs = experiences.flatMap((experience) =>
    experience.positions
      .filter(
        (position) =>
          !position.employmentPeriod.end && position.showInOverview !== false
      )
      .map((position) => ({
        title: position.title,
        company: experience.companyName,
        website: experience.companyWebsite ?? "",
        experienceId: experience.id,
      }))
  )

  return {
    profile: {
      ...profile,
      jobs: resolveOverviewJobs(profile.jobs, databaseJobs, databaseReady),
    },
    socialLinks,
    experiences,
    education,
    projects,
    techStack,
    bookmarks,
    homeSections: settings.homeSections,
  }
}

export function resolveOverviewJobs(
  profileJobs: User["jobs"],
  databaseJobs: User["jobs"],
  databaseReady: boolean
): User["jobs"] {
  return databaseReady ? databaseJobs : profileJobs
}

export async function getPublicBlogPosts(locale: AppLocale): Promise<Doc[]> {
  if ((await getContentSource()) === "ready") {
    try {
      return (await getPublishedPosts(locale)).map(mapPostSummary)
    } catch {
      // Fall through to the read-only local content when the database is down.
    }
  }

  return getBlogPosts(locale)
}

export async function getPublicBlogPost(locale: AppLocale, slug: string) {
  if ((await getContentSource()) === "ready") {
    try {
      const post = await getPublishedPost(locale, slug)
      return post ? mapPostDetail(post) : null
    } catch {
      // Fall through to the read-only local content when the database is down.
    }
  }

  return getBlogPosts(locale).find((post) => post.slug === slug)
}

export async function getPublicPageText(
  page: SeoPageId,
  locale: AppLocale,
  variables: SeoVariables = {}
): Promise<SeoTemplate | null> {
  if ((await getContentSource()) !== "ready") return null

  try {
    return await getPageSeo(page, resolveLocale(locale), variables)
  } catch {
    return null
  }
}

export function isHomeSectionVisible(
  settings: SiteSettingsData["homeSections"],
  id: string
) {
  return settings[id] !== false
}
