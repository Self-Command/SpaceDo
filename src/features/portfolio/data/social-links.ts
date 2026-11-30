import type { SocialProfile } from "@/features/portfolio/types/social-links"

/**
 * Keyed registry of social profiles — the single source of truth. Icons are
 * bound separately in `social-link-icons.tsx` (keyed by the same `SocialName`),
 * so adding a profile here forces the icon map to stay in sync at compile time.
 *
 * `github.handle` also feeds the contributions graph on the home page.
 */
export const SOCIAL = {
  x: {
    title: "𝕏",
    handle: "@viliel",
    href: "https://x.com/viliel",
    sameAs: true,
  },
  github: {
    title: "GitHub",
    handle: "Self-Command",
    href: "https://github.com/Self-Command",
    sameAs: true,
  },
  bilibili: {
    title: "Bilibili",
    handle: "viliel",
    // Replace with your space URL, e.g. https://space.bilibili.com/<uid>
    href: "https://space.bilibili.com/",
  },
} satisfies Record<string, SocialProfile>

export type SocialName = keyof typeof SOCIAL

export type SocialLink = SocialProfile & { name: SocialName }

export const SOCIAL_LINKS: SocialLink[] = (
  Object.entries(SOCIAL) as [SocialName, SocialProfile][]
).map(([name, profile]) => ({ name, ...profile }))
