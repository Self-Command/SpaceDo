import type { Locale } from "@/i18n/config"
import { messages } from "@/i18n/messages"
import { format } from "date-fns"
import { BoxIcon } from "lucide-react"

import type { PostDetail, PostSummary } from "@/features/blog/types"
import { BOOKMARKS } from "@/features/bookmark/data"
import {
  BOOKMARK_CATEGORY_TO_PARAM,
  BookmarkCategory,
  type Bookmark,
} from "@/features/bookmark/types"
import type { Doc } from "@/features/doc/types/document"
import { EXPERIENCES } from "@/features/portfolio/data/experiences"
import { PROJECTS } from "@/features/portfolio/data/projects"
import { TECH_STACK } from "@/features/portfolio/data/tech-stack"
import type {
  BookmarkData,
  EducationData,
  ExperienceData,
  ProfileData,
  ProjectData,
  TechCategoryData,
} from "@/features/portfolio/data/types"
import { USER } from "@/features/portfolio/data/user"
import { getPositionIcon } from "@/features/portfolio/lib/position-icons"
import type { Education } from "@/features/portfolio/types/education"
import type { Experience } from "@/features/portfolio/types/experiences"
import type { Project } from "@/features/portfolio/types/projects"
import type { TechStack } from "@/features/portfolio/types/tech-stack"
import type { User } from "@/features/portfolio/types/user"

function displayMonth(value: string) {
  const [year, month] = value.split("-")
  return month ? `${month}.${year}` : value
}

function displayProjectDate(value: string) {
  const date = new Date(`${value}-01T00:00:00Z`)
  return Number.isNaN(date.getTime()) ? value : format(date, "MMM 01, yyyy")
}

function encodeBase64(value: string) {
  return value ? Buffer.from(value).toString("base64") : ""
}

function matchesSeed(value: string, seedValue: string) {
  return value.trim() === seedValue.trim()
}

function seedExperienceFor(experience: ExperienceData) {
  return experience.seedKey
    ? EXPERIENCES.find((seed) => seed.id === experience.seedKey)
    : undefined
}

function seedProjectFor(project: ProjectData) {
  return project.seedKey
    ? PROJECTS.find((seed) => seed.id === project.seedKey)
    : undefined
}

export function mapProfile(
  profile: ProfileData,
  locale: Locale,
  fallback: User
): User {
  const copy = messages[locale].portfolio.user
  const zh = messages.zh.portfolio.user
  const seedAbout = zh.about
  const seedTaglines = [zh.tagline1, zh.tagline2, zh.tagline3]
  const taglinesMatchSeed =
    profile.taglines.length === seedTaglines.length &&
    profile.taglines.every((tagline, index) =>
      matchesSeed(tagline, seedTaglines[index]!)
    )

  return {
    ...fallback,
    firstName: profile.firstName || fallback.firstName,
    lastName: profile.lastName || fallback.lastName,
    displayName: profile.displayName || fallback.displayName,
    username: profile.username || fallback.username,
    bio: copy.bio,
    taglines: taglinesMatchSeed
      ? [copy.tagline1, copy.tagline2, copy.tagline3]
      : profile.taglines,
    address: matchesSeed(profile.location, zh.address)
      ? copy.address
      : profile.location,
    about: matchesSeed(profile.about, seedAbout) ? copy.about : profile.about,
    jobTitle: matchesSeed(profile.jobTitle, zh.jobTitle)
      ? copy.jobTitle
      : profile.jobTitle,
    emailB64: profile.email ? encodeBase64(profile.email) : fallback.emailB64,
    phoneNumberB64: profile.phone
      ? encodeBase64(profile.phone)
      : fallback.phoneNumberB64,
    avatar: profile.avatarUrl ?? fallback.avatar,
    avatarOutline: profile.avatarUrl ?? fallback.avatarOutline,
    avatarMonochrome: profile.avatarUrl ?? fallback.avatarMonochrome,
    ogImage: profile.ogImageUrl ?? fallback.ogImage,
    keywords: profile.keywords.length ? profile.keywords : fallback.keywords,
    timeZone: profile.timeZone || fallback.timeZone,
    dateCreated: profile.createdAt.slice(0, 10),
  }
}

export function mapExperiences(
  data: ExperienceData[],
  locale: Locale = "zh"
): Experience[] {
  const copy = messages[locale].portfolio.experience.independent

  return data.map((experience) => {
    const seed = seedExperienceFor(experience)
    const seedLocationMatches =
      Boolean(seed) && matchesSeed(experience.location, seed?.location ?? "")

    const positions = experience.positions.map((position) => {
      const seedPosition = position.seedKey
        ? seed?.positions.find((item) => item.id === position.seedKey)
        : undefined
      const titleMatches =
        Boolean(seedPosition) &&
        matchesSeed(position.title, seedPosition?.title ?? "")
      const descriptionMatches =
        Boolean(seedPosition) &&
        matchesSeed(position.description, seedPosition?.description ?? "")
      const employmentTypeMatches =
        Boolean(seedPosition) &&
        matchesSeed(position.employmentType, seedPosition?.employmentType ?? "")
      return {
        id: seedPosition?.id ?? position.id,
        title: titleMatches ? copy.positionTitle : position.title,
        employmentPeriod: {
          start: displayMonth(position.startDate),
          end: position.endDate ? displayMonth(position.endDate) : undefined,
        },
        employmentType: employmentTypeMatches
          ? copy.employmentType
          : position.employmentType || undefined,
        description: descriptionMatches
          ? copy.description
          : position.description || undefined,
        icon: getPositionIcon(position.icon),
        skills: position.skills,
        isExpanded: position.isExpanded,
        showInOverview: position.showInOverview,
      }
    })

    return {
      id: seed?.id ?? experience.id,
      companyName: experience.companyName,
      companyLogo: experience.logoUrl ?? undefined,
      companyWebsite: experience.companyWebsite || undefined,
      location:
        seed && seedLocationMatches
          ? copy.location
          : experience.location || undefined,
      locationType:
        experience.locationType === "On-site" ||
        experience.locationType === "Hybrid" ||
        experience.locationType === "Remote"
          ? experience.locationType
          : undefined,
      positions,
      isCurrentEmployer: experience.positions.some(
        (position) => !position.endDate
      ),
    } satisfies Experience
  })
}

export function mapEducation(data: EducationData[]): Education[] {
  return data.map((item) => ({
    id: item.id,
    school: item.school,
    degree: item.degree || undefined,
    fieldOfStudy: item.fieldOfStudy || undefined,
    period: {
      start: displayMonth(item.startDate),
      end: item.endDate ? displayMonth(item.endDate) : undefined,
    },
    description: item.description || undefined,
    skills: item.skills,
    isExpanded: item.isExpanded,
  }))
}

export function mapProjects(
  data: ProjectData[],
  locale: Locale = "zh"
): Project[] {
  return data.map((project) => {
    const staticProject = seedProjectFor(project)
    const seedDescriptionMatches =
      Boolean(staticProject) &&
      matchesSeed(project.description, staticProject?.description ?? "")
    const localizedDescription = staticProject
      ? messages[locale].portfolio.projects[
          staticProject.id as keyof typeof messages.zh.portfolio.projects
        ]?.description
      : undefined

    return {
      id: staticProject?.id ?? project.id,
      title: project.title,
      period: {
        start: displayProjectDate(project.startDate),
        end: project.endDate ? displayProjectDate(project.endDate) : undefined,
      },
      link: project.url,
      skills: project.skills,
      description: seedDescriptionMatches
        ? (localizedDescription ?? project.description) || undefined
        : project.description || undefined,
      icon: staticProject?.icon ?? <BoxIcon className="size-4" />,
      isExpanded: project.isExpanded,
    } satisfies Project
  })
}

export function mapTechStack(data: TechCategoryData[]): TechStack[] {
  return data.flatMap((category) =>
    category.items.map((item) => {
      const staticItem = TECH_STACK.find((entry) => entry.title === item.name)

      return {
        key: item.id,
        title: item.name,
        href: item.url,
        icon: staticItem?.icon ?? <BoxIcon className="size-3.5" />,
        categories: [category.name],
      }
    })
  )
}

function bookmarkCategory(slug: string): BookmarkCategory {
  const match = Object.entries(BOOKMARK_CATEGORY_TO_PARAM).find(
    ([, value]) => value === slug
  )
  return (
    (match?.[0] as BookmarkCategory | undefined) ?? BookmarkCategory.ARTICLE
  )
}

export function mapBookmarks(data: BookmarkData[]): Bookmark[] {
  return data.map((bookmark) => {
    const staticBookmark = BOOKMARKS.find((item) => item.url === bookmark.url)

    return {
      title: bookmark.title,
      url: bookmark.url,
      author: bookmark.author || undefined,
      icon: staticBookmark?.icon,
      category: bookmarkCategory(bookmark.category.slug),
      bookmarkedAt: bookmark.bookmarkedAt,
      why: bookmark.note || undefined,
    }
  })
}

export function mapPostSummary(post: PostSummary): Doc {
  return {
    slug: post.slug,
    content: "",
    metadata: {
      title: post.title,
      description: post.description,
      image: post.coverUrl ?? undefined,
      category: "blog",
      pinned: post.pinned,
      createdAt: post.publishedAt,
      updatedAt: post.updatedAt,
    },
  }
}

export function mapPostDetail(post: PostDetail): Doc {
  const summary = mapPostSummary(post)

  return {
    ...summary,
    content: post.content,
    metadata: {
      ...summary.metadata,
      coverWidth: post.coverWidth || undefined,
      coverHeight: post.coverHeight || undefined,
    },
  }
}

export function mapExperienceOverview(
  experiences: ExperienceData[],
  locale: Locale = "zh"
) {
  return mapExperiences(experiences, locale).flatMap(
    (experience, experienceIndex) =>
      experience.positions.flatMap((position, positionIndex) => {
        const original = experiences[experienceIndex]?.positions[positionIndex]
        return original?.showInOverview && !original.endDate
          ? [
              {
                title: position.title,
                company: experience.companyName,
                website: experience.companyWebsite ?? "",
                experienceId: experience.id,
              },
            ]
          : []
      })
  )
}

export const fallbackProfile = USER
export const fallbackExperiences = EXPERIENCES
