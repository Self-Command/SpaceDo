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
    handle: "@hualuo9700",
    href: "https://x.com/hualuo9700",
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
    handle: "634631343",
    href: "https://space.bilibili.com/634631343",
  },
} satisfies Record<string, SocialProfile>

export type SocialName = keyof typeof SOCIAL

export type SocialLink = SocialProfile & { name: SocialName }

export const SOCIAL_LINKS: SocialLink[] = (
  Object.entries(SOCIAL) as [SocialName, SocialProfile][]
).map(([name, profile]) => ({ name, ...profile }))
