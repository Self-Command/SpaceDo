import postgres, { type TransactionSql } from "postgres"

import {
  seedBookmarks,
  seedEducation,
  seedExperiences,
  seedPosts,
  seedProfile,
  seedProjects,
  seedSocialLinks,
  seedTechCategories,
} from "./seed-data"

async function seedContent(sql: TransactionSql) {
  const [settings] = await sql<
    { contentSeededAt: Date | null }[]
  >`select content_seeded_at as "contentSeededAt" from site_settings where id = 1 for update`

  if (!settings || settings.contentSeededAt) return

  const [profile] = await sql<{ id: number }[]>`
    select id from profile where id = 1 limit 1
  `

  if (profile) {
    await sql`update site_settings set content_seeded_at = now() where id = 1`
    return
  }

  await sql`
    insert into profile (
      id, first_name, last_name, display_name, username, job_title,
      taglines, about, location, email, phone, time_zone, keywords
    ) values (
      ${seedProfile.id}, ${seedProfile.firstName}, ${seedProfile.lastName},
      ${seedProfile.displayName}, ${seedProfile.username},
      ${seedProfile.jobTitle}, ${seedProfile.taglines}, ${seedProfile.about},
      ${seedProfile.location}, ${seedProfile.email}, ${seedProfile.phone},
      ${seedProfile.timeZone}, ${seedProfile.keywords}
    )
  `

  for (const [sortOrder, link] of seedSocialLinks.entries()) {
    await sql`
      insert into social_link (platform, handle, url, same_as, sort_order)
      values (${link.platform}, ${link.handle}, ${link.url}, ${link.sameAs}, ${sortOrder})
    `
  }

  for (const [sortOrder, company] of seedExperiences.entries()) {
    const [experience] = await sql<{ id: string }[]>`
      insert into experience (
        seed_key, company_name, company_website, location, location_type,
        sort_order
      ) values (
        ${company.seedKey}, ${company.companyName}, ${company.companyWebsite},
        ${company.location}, ${company.locationType}, ${sortOrder}
      ) returning id
    `

    for (const [positionOrder, position] of company.positions.entries()) {
      await sql`
        insert into experience_position (
          experience_id, seed_key, title, employment_type, start_date, end_date,
          description, skills, icon, is_expanded, show_in_overview, sort_order
        ) values (
          ${experience.id}, ${position.seedKey}, ${position.title},
          ${position.employmentType}, ${position.startDate}, ${position.endDate},
          ${position.description}, ${position.skills}, ${position.icon},
          ${position.isExpanded}, ${position.showInOverview}, ${positionOrder}
        )
      `
    }
  }

  for (const [sortOrder, item] of seedEducation.entries()) {
    await sql`
      insert into education (
        school, degree, field_of_study, start_date, end_date, description,
        skills, is_expanded, sort_order
      ) values (
        ${item.school}, ${item.degree}, ${item.fieldOfStudy}, ${item.startDate},
        ${item.endDate}, ${item.description}, ${item.skills},
        ${item.isExpanded}, ${sortOrder}
      )
    `
  }

  for (const [sortOrder, project] of seedProjects.entries()) {
    await sql`
      insert into project (
        seed_key, title, url, start_date, end_date, description, skills,
        is_expanded, sort_order
      ) values (
        ${project.seedKey}, ${project.title}, ${project.url},
        ${project.startDate}, ${project.endDate}, ${project.description},
        ${project.skills}, ${project.isExpanded}, ${sortOrder}
      )
    `
  }

  for (const [categoryOrder, category] of seedTechCategories.entries()) {
    const [row] = await sql<{ id: string }[]>`
      insert into tech_category (name, sort_order)
      values (${category.name}, ${categoryOrder}) returning id
    `

    for (const [itemOrder, item] of category.items.entries()) {
      await sql`
        insert into tech_item (category_id, name, url, sort_order)
        values (${row.id}, ${item.name}, ${item.url}, ${itemOrder})
      `
    }
  }

  for (const [sortOrder, bookmark] of seedBookmarks.entries()) {
    const [category] = await sql<{ id: string }[]>`
      select id from bookmark_category where slug = ${bookmark.categorySlug}
    `
    if (!category) continue

    await sql`
      insert into bookmark (
        category_id, title, url, author, note, bookmarked_at, sort_order
      ) values (
        ${category.id}, ${bookmark.title}, ${bookmark.url}, ${bookmark.author},
        ${bookmark.note}, ${bookmark.bookmarkedAt}, ${sortOrder}
      )
    `
  }

  for (const post of seedPosts) {
    const [row] = await sql<{ id: string }[]>`
      insert into post (published_at, pinned)
      values (${post.publishedAt}, ${post.pinned}) returning id
    `

    for (const translation of post.translations) {
      await sql`
        insert into post_translation (
          post_id, locale, slug, title, description, content, status
        ) values (
          ${row.id}, ${translation.locale}, ${translation.slug},
          ${translation.title}, ${translation.description},
          ${translation.content}, ${translation.status}
        )
      `
    }
  }

  await sql`update site_settings set content_seeded_at = now() where id = 1`
}

/** Seeds the current SpaceDo content once per database. */
export async function seedIfEmpty() {
  const databaseUrl = process.env.DATABASE_URL?.trim()
  if (!databaseUrl) return

  const sql = postgres(databaseUrl, { max: 1 })

  try {
    await sql.begin(seedContent)
  } finally {
    await sql.end()
  }
}
