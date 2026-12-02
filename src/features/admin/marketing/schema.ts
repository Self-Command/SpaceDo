import { z } from "zod"

export const localeSchema = z.enum(["zh", "en"])

const mediaId = z.uuid().nullable()
const optionalUrl = z.string().trim().default("")

export const testimonialSchema = z.object({
  locale: localeSchema,
  authorName: z.string().trim().min(1).max(120),
  authorTagline: z.string().trim().max(180).default(""),
  authorUrl: optionalUrl,
  quote: z.string().trim().min(1).max(5000),
  date: z.string().trim().max(20).default(""),
  avatarMediaId: mediaId,
  isVerified: z.boolean().default(false),
  isFeatured: z.boolean().default(false),
  enabled: z.boolean().default(true),
})

export const timelineSchema = z.object({
  locale: localeSchema,
  year: z.coerce.number().int().min(1900).max(2100),
  content: z.string().trim().max(2000).default(""),
  imageMediaId: mediaId,
  enabled: z.boolean().default(true),
})

export const sponsorSchema = z.object({
  kind: z.enum(["organization", "individual"]),
  name: z.string().trim().min(1).max(120),
  url: optionalUrl,
  tier: z.enum(["platinum", "gold", "silver", "osp"]),
  logoSlug: z.string().trim().nullable(),
  logoMediaId: mediaId,
  githubUsername: z.string().trim().max(80).default(""),
  enabled: z.boolean().default(true),
})

export const craftSchema = z.object({
  locale: localeSchema,
  description: z.string().trim().min(1).max(1000),
  mediaKind: z.enum(["image", "video", "gallery"]),
  mediaUrl: z.string().trim().default(""),
  posterUrl: z.string().trim().default(""),
  alt: z.string().trim().max(300).default(""),
  width: z.coerce.number().int().min(0).default(0),
  height: z.coerce.number().int().min(0).default(0),
  publishedAt: z.string().trim().max(20).default(""),
  registryHref: z.string().trim().default(""),
  xPostUrl: z.string().trim().default(""),
  pickedByBestDesignsOnX: z.boolean().default(false),
  enabled: z.boolean().default(true),
})

export const registryOverrideSchema = z.object({
  kind: z.enum(["block", "component"]),
  name: z.string().trim().min(1).max(160),
  locale: localeSchema,
  title: z.string().trim().max(180).default(""),
  description: z.string().trim().max(2000).default(""),
  sourceCode: z.string().max(200_000).default(""),
  category: z.string().trim().max(120).default(""),
  href: z
    .string()
    .trim()
    .max(2_048)
    .default("")
    .refine(
      (value) =>
        value === "" ||
        (value.startsWith("/") && !value.startsWith("//")) ||
        /^https?:\/\//i.test(value),
      "Use a relative path or an http(s) URL"
    ),
  previewMediaId: mediaId,
  enabled: z.boolean().default(true),
})

export type TestimonialInput = z.infer<typeof testimonialSchema>
export type TimelineInput = z.infer<typeof timelineSchema>
export type SponsorInput = z.infer<typeof sponsorSchema>
export type CraftInput = z.infer<typeof craftSchema>
export type RegistryOverrideInput = z.infer<typeof registryOverrideSchema>
