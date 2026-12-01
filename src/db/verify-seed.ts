import postgres from "postgres"

const databaseUrl = process.env.DATABASE_URL?.trim()

if (!databaseUrl) {
  throw new Error("DATABASE_URL is required")
}

async function main() {
  const sql = postgres(databaseUrl!, { max: 1 })

  try {
    const [stats] = await sql<
      {
        profile: number
        experience: number
        position: number
        project: number
        tech: number
        social: number
        post: number
        translation: number
        seededAt: Date | null
      }[]
    >`
      select
        (select count(*)::int from profile) as profile,
        (select count(*)::int from experience) as experience,
        (select count(*)::int from experience_position) as position,
        (select count(*)::int from project) as project,
        (select count(*)::int from tech_item) as tech,
        (select count(*)::int from social_link) as social,
        (select count(*)::int from post) as post,
        (select count(*)::int from post_translation) as translation,
        (select content_seeded_at from site_settings where id = 1) as "seededAt"
    `

    const [sourceContent] = await sql<{ count: number }[]>`
      select count(*)::int as count
      from (
        select display_name as value from profile
        union all
        select company_name from experience
        union all
        select title from project
        union all
        select content from post_translation
      ) content
      where value ilike '%mehmetsahin%' or value ilike '%mehmet şahin%'
    `

    if (!stats?.seededAt) {
      throw new Error("Seed marker is missing")
    }
    if (stats.profile !== 1) {
      throw new Error(`Expected one profile row, got ${stats.profile}`)
    }
    if (stats.experience < 1 || stats.position < 1) {
      throw new Error("Experience seed is incomplete")
    }
    if (stats.project < 1 || stats.tech < 1) {
      throw new Error("Portfolio seed is incomplete")
    }
    if (sourceContent.count > 0) {
      throw new Error("Source-author personal content was found in the seed")
    }

    console.log(
      JSON.stringify(
        {
          ok: true,
          profile: stats.profile,
          experience: stats.experience,
          positions: stats.position,
          projects: stats.project,
          tech: stats.tech,
          social: stats.social,
          posts: stats.post,
          translations: stats.translation,
          seededAt: stats.seededAt.toISOString(),
        },
        null,
        2
      )
    )
  } finally {
    await sql.end()
  }
}

main().catch((error: unknown) => {
  console.error(error)
  process.exitCode = 1
})
