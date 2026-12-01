/**
 * Feature switches. Everything that ships with the template can be turned off
 * here: the nav, the home page sections, the sitemap, llms.txt, and the routes
 * themselves (via `src/proxy.ts`, which redirects a disabled section home).
 */
export const FEATURES = {
  /** Site-wide sound preference and link-click sound */
  sound: true,
  /** Component docs, the registry pages, and the showcase */
  components: false,
  /** Block gallery and block previews */
  blocks: true,
  /** Craft feed */
  craft: true,
  /** Sponsors page and sponsor sections */
  sponsors: false,
  /** Blog list and posts */
  blog: true,
  /** Bookmarks page */
  bookmarks: true,
  /** Insights page */
  insights: true,
  /** Testimonials page */
  testimonials: true,
  /** Timeline page */
  timeline: true,
  /** Grounded AI chat */
  chat: true,
  /** WakaTime coding statistics */
  wakatime: true,
  /** Print-ready resume */
  resume: true,
} as const

export type FeatureKey = keyof typeof FEATURES

/** Longest prefix wins, so `/components/showcase` still maps to `components`. */
const ROUTE_FEATURES: { prefix: string; feature: FeatureKey }[] = [
  { prefix: "/chat", feature: "chat" },
  { prefix: "/stats", feature: "wakatime" },
  { prefix: "/resume", feature: "resume" },
  { prefix: "/components", feature: "components" },
  { prefix: "/blocks", feature: "blocks" },
  { prefix: "/craft", feature: "craft" },
  { prefix: "/sponsors", feature: "sponsors" },
  { prefix: "/blog", feature: "blog" },
  { prefix: "/bookmarks", feature: "bookmarks" },
  { prefix: "/insights", feature: "insights" },
  { prefix: "/testimonials", feature: "testimonials" },
  { prefix: "/timeline", feature: "timeline" },
]

/** Returns true when the pathname does not belong to a disabled feature. */
export function isPathEnabled(pathname: string): boolean {
  const match = ROUTE_FEATURES.find(
    (route) =>
      pathname === route.prefix ||
      pathname.startsWith(`${route.prefix}/`) ||
      pathname.startsWith(`${route.prefix}.`)
  )

  return match ? FEATURES[match.feature] : true
}
