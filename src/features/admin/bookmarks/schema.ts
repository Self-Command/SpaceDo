import { z } from "zod"

export const bookmarkSchema = z.object({
  categoryId: z.uuid(),
  title: z.string().trim().min(1).max(200),
  url: z.url({ protocol: /^https?$/ }),
  author: z.string().trim().max(100),
  note: z.string().trim().max(400),
  icon: z.object({
    slug: z.string().max(100).nullable(),
    mediaId: z.uuid().nullable(),
  }),
  bookmarkedAt: z.iso.date(),
})

export type BookmarkInput = z.infer<typeof bookmarkSchema>
