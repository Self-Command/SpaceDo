import { BOOKMARKS } from "@/features/bookmark/data"
import { BOOKMARK_CATEGORY_TO_PARAM } from "@/features/bookmark/types"
import { getBlogPosts } from "@/features/doc/data/documents"
import { EDUCATION } from "@/features/portfolio/data/education"
import { EXPERIENCES } from "@/features/portfolio/data/experiences"
import { PROJECTS } from "@/features/portfolio/data/projects"
import { SOCIAL } from "@/features/portfolio/data/social-links"
import { TECH_STACK } from "@/features/portfolio/data/tech-stack"
import { USER } from "@/features/portfolio/data/user"

function decodeBase64(value: string) {
  try {
    return Buffer.from(value, "base64").toString("utf8")
  } catch {
    return ""
  }
}

function toMonth(value: string | undefined | null): string | null {
  if (!value) return null

  const yearOnly = /^(\d{4})$/.exec(value)
  if (yearOnly) return `${yearOnly[1]}-01`

  const dotted = /^(\d{1,2})\.(\d{4})$/.exec(value)
  if (dotted) {
    return `${dotted[2]}-${dotted[1].padStart(2, "0")}`
  }

  const parsed = new Date(value)
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 7)
  }

  return null
}

export const seedProfile = {
  id: 1,
  firstName: USER.firstName,
  lastName: USER.lastName,
  displayName: USER.displayName,
  username: USER.username,
  jobTitle: USER.jobTitle,
  taglines: USER.taglines,
  about: USER.about,
  location: USER.address,
  email: decodeBase64(USER.emailB64),
  phone: decodeBase64(USER.phoneNumberB64),
  timeZone: USER.timeZone,
  avatarId: null,
  ogImageId: null,
  keywords: USER.keywords,
}

export const seedSocialLinks = (
  Object.entries(SOCIAL) as [
    string,
    { handle: string; href: string; sameAs?: boolean },
  ][]
).map(([platform, profile]) => ({
  platform,
  handle: profile.handle,
  url: profile.href,
  sameAs: profile.sameAs ?? true,
}))

export const seedExperiences = EXPERIENCES.map((experience) => ({
  seedKey: experience.id,
  companyName: experience.companyName,
  companyWebsite: experience.companyWebsite ?? "",
  location: experience.location ?? "",
  locationType: experience.locationType ?? "",
  positions: experience.positions.map((position) => ({
    seedKey: position.id,
    title: position.title,
    employmentType: position.employmentType ?? "",
    startDate:
      toMonth(position.employmentPeriod.start) ??
      new Date().toISOString().slice(0, 7),
    endDate: toMonth(position.employmentPeriod.end),
    description: position.description ?? "",
    skills: position.skills ?? [],
    icon: "code",
    isExpanded: position.isExpanded ?? false,
    showInOverview: experience.isCurrentEmployer
      ? !position.employmentPeriod.end
      : false,
  })),
}))

export const seedEducation = EDUCATION.map((item) => ({
  school: item.school,
  degree: item.degree ?? "",
  fieldOfStudy: item.fieldOfStudy ?? "",
  startDate: toMonth(item.period.start) ?? "2020-01",
  endDate: toMonth(item.period.end),
  description: item.description ?? "",
  skills: item.skills ?? [],
  isExpanded: item.isExpanded ?? false,
}))

export const seedProjects = PROJECTS.map((project) => ({
  seedKey: project.id,
  title: project.title,
  url: project.link,
  startDate: toMonth(project.period.start) ?? "2024-01",
  endDate: toMonth(project.period.end),
  description: project.description ?? "",
  skills: project.skills,
  isExpanded: project.isExpanded ?? false,
}))

const categoryOrder = [
  "Language",
  "Framework",
  "Styling",
  "Runtime",
  "Design",
  "AI Tools",
  "AI Vendors",
]

export const seedTechCategories = categoryOrder
  .map((name) => ({
    name,
    items: TECH_STACK.filter((item) => item.categories.includes(name)).map(
      (item) => ({
        name: item.title,
        url: item.href,
      })
    ),
  }))
  .filter((category) => category.items.length > 0)

export const seedBookmarks = BOOKMARKS.map((bookmark) => ({
  categorySlug: BOOKMARK_CATEGORY_TO_PARAM[bookmark.category],
  title: bookmark.title,
  url: bookmark.url,
  author: bookmark.author ?? "",
  note: bookmark.why ?? "",
  bookmarkedAt: bookmark.bookmarkedAt,
}))

type SeedTranslation = {
  locale: "zh" | "en"
  slug: string
  title: string
  description: string
  content: string
  status: "draft" | "published"
}

type SeedPost = {
  publishedAt: string
  pinned: boolean
  translations: SeedTranslation[]
}

const zhPosts = new Map(getBlogPosts("zh").map((post) => [post.slug, post]))
const enPosts = new Map(getBlogPosts("en").map((post) => [post.slug, post]))
const blogSlugs = new Set([...zhPosts.keys(), ...enPosts.keys()])

export const seedPosts: SeedPost[] = [...blogSlugs].flatMap((slug) => {
  const zh = zhPosts.get(slug)
  const en = enPosts.get(slug)
  const source = zh ?? en
  if (!source) return []

  const translations: SeedTranslation[] = []

  if (zh) {
    translations.push({
      locale: "zh",
      slug: zh.slug,
      title: zh.metadata.title,
      description: zh.metadata.description,
      content: zh.content,
      status: "published",
    })
  }

  if (en) {
    translations.push({
      locale: "en",
      slug: en.slug,
      title: en.metadata.title,
      description: en.metadata.description,
      content: en.content,
      status: "published",
    })
  }

  return [
    {
      publishedAt: source.metadata.createdAt.slice(0, 10),
      pinned: Boolean(source.metadata.pinned),
      translations,
    },
  ]
})
