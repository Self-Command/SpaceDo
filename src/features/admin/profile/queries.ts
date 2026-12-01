import "server-only"

import { getDb, schema } from "@/db"
import { eq } from "drizzle-orm"

import { getMediaItemsByIds } from "@/features/media/data/media"

import type { ProfileInput } from "./schema"

export async function getProfileForAdmin() {
  const [row] = await getDb()
    .select()
    .from(schema.profile)
    .where(eq(schema.profile.id, 1))
    .limit(1)

  if (!row) return null

  const media = await getMediaItemsByIds([row.avatarId, row.ogImageId])

  return {
    values: {
      displayName: row.displayName,
      firstName: row.firstName,
      lastName: row.lastName,
      username: row.username,
      jobTitle: row.jobTitle,
      taglines: row.taglines,
      about: row.about,
      location: row.location,
      email: row.email,
      phone: row.phone,
      timeZone: row.timeZone,
      avatarId: row.avatarId,
      ogImageId: row.ogImageId,
      keywords: row.keywords,
    } satisfies ProfileInput,
    avatar: row.avatarId ? (media.get(row.avatarId) ?? null) : null,
    ogImage: row.ogImageId ? (media.get(row.ogImageId) ?? null) : null,
  }
}
