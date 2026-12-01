import "server-only"

import { getDb, schema } from "@/db"
import { asc, eq } from "drizzle-orm"

import type { IconValue } from "@/features/admin/components/form/icon-picker"
import { getMediaItemsByIds } from "@/features/media/data/media"
import type { MediaItem } from "@/features/media/types"
import { getSimpleIcon } from "@/features/portfolio/lib/simple-icons"

function toIconValue(
  slug: string | null,
  mediaId: string | null,
  media: Map<string, MediaItem>
): IconValue {
  const icon = slug ? getSimpleIcon(slug) : undefined

  return {
    simpleIcon: icon
      ? { slug: icon.slug, title: icon.title, path: icon.path }
      : null,
    media: mediaId ? (media.get(mediaId) ?? null) : null,
  }
}

export async function listExperiencesForAdmin() {
  const db = getDb()
  const [companies, positions] = await Promise.all([
    db
      .select()
      .from(schema.experience)
      .orderBy(asc(schema.experience.sortOrder)),
    db
      .select()
      .from(schema.experiencePosition)
      .orderBy(asc(schema.experiencePosition.sortOrder)),
  ])
  const media = await getMediaItemsByIds(companies.map((row) => row.logoId))

  return companies.map((company) => ({
    ...company,
    createdAt: company.createdAt.toISOString(),
    updatedAt: company.updatedAt.toISOString(),
    logo: company.logoId ? (media.get(company.logoId) ?? null) : null,
    positions: positions.filter((row) => row.experienceId === company.id),
  }))
}

export async function getExperienceForAdmin(id: string) {
  const db = getDb()
  const [company] = await db
    .select()
    .from(schema.experience)
    .where(eq(schema.experience.id, id))
    .limit(1)
  if (!company) return null

  const positions = await db
    .select()
    .from(schema.experiencePosition)
    .where(eq(schema.experiencePosition.experienceId, id))
    .orderBy(asc(schema.experiencePosition.sortOrder))
  const media = await getMediaItemsByIds([company.logoId])

  return {
    values: {
      companyName: company.companyName,
      companyWebsite: company.companyWebsite,
      logoId: company.logoId,
      location: company.location,
      locationType: company.locationType as
        | ""
        | "On-site"
        | "Hybrid"
        | "Remote",
      positions: positions.map((row) => ({
        id: row.id,
        title: row.title,
        employmentType: row.employmentType,
        startDate: row.startDate,
        endDate: row.endDate,
        description: row.description,
        skills: row.skills,
        icon: row.icon,
        isExpanded: row.isExpanded,
        showInOverview: row.showInOverview,
      })),
    },
    logo: company.logoId ? (media.get(company.logoId) ?? null) : null,
  }
}

export type ExperienceFormData = NonNullable<
  Awaited<ReturnType<typeof getExperienceForAdmin>>
>

export async function listEducationForAdmin() {
  return getDb()
    .select()
    .from(schema.education)
    .orderBy(asc(schema.education.sortOrder))
}

export type ProjectListItem = {
  id: string
  title: string
  url: string
  startDate: string
  endDate: string | null
  icon: IconValue
}

export async function listProjectsForAdmin(): Promise<ProjectListItem[]> {
  const rows = await getDb()
    .select()
    .from(schema.project)
    .orderBy(asc(schema.project.sortOrder))
  const media = await getMediaItemsByIds(rows.map((row) => row.iconMediaId))
  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    url: row.url,
    startDate: row.startDate,
    endDate: row.endDate,
    icon: toIconValue(row.iconSlug, row.iconMediaId, media),
  }))
}

export async function getProjectForAdmin(id: string) {
  const [row] = await getDb()
    .select()
    .from(schema.project)
    .where(eq(schema.project.id, id))
    .limit(1)
  if (!row) return null
  const media = await getMediaItemsByIds([row.iconMediaId])
  const icon: IconValue = {
    simpleIcon: row.iconSlug ? (getSimpleIcon(row.iconSlug) ?? null) : null,
    media: row.iconMediaId ? (media.get(row.iconMediaId) ?? null) : null,
  }
  return {
    values: {
      title: row.title,
      url: row.url,
      startDate: row.startDate,
      endDate: row.endDate,
      description: row.description,
      skills: row.skills,
      icon: {
        slug: row.iconSlug,
        mediaId: row.iconMediaId,
      },
      isExpanded: row.isExpanded,
    },
    icon,
  }
}

export async function listTechStackForAdmin() {
  const db = getDb()
  const [categories, items] = await Promise.all([
    db
      .select()
      .from(schema.techCategory)
      .orderBy(asc(schema.techCategory.sortOrder)),
    db.select().from(schema.techItem).orderBy(asc(schema.techItem.sortOrder)),
  ])
  const media = await getMediaItemsByIds(items.map((row) => row.iconMediaId))
  return categories.map((category) => ({
    ...category,
    items: items
      .filter((item) => item.categoryId === category.id)
      .map((item) => ({
        ...item,
        icon: item.iconMediaId ? (media.get(item.iconMediaId) ?? null) : null,
      })),
  }))
}
