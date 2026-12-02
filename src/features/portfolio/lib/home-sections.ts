/**
 * Home page sections in their default display order. The admin can reorder
 * and hide every section; sections without content are hidden automatically.
 */
export const HOME_SECTIONS = [
  { id: "profileHeader", label: "Profile header" },
  { id: "overview", label: "Overview" },
  { id: "socialLinks", label: "Social links" },
  { id: "githubContributions", label: "GitHub contributions" },
  { id: "hello", label: "About" },
  { id: "sponsorsCarousel", label: "Sponsors carousel" },
  { id: "testimonials", label: "Testimonials" },
  { id: "numbers", label: "Numbers" },
  { id: "components", label: "Components" },
  { id: "blocks", label: "Blocks" },
  { id: "blog", label: "Blog" },
  { id: "stack", label: "Tech stack" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "projects", label: "Projects" },
  { id: "recognition", label: "Recognition" },
  { id: "sponsors", label: "Sponsors" },
] as const

export type HomeSectionId = (typeof HOME_SECTIONS)[number]["id"]

export type HomeSectionsSettings = Record<
  string,
  boolean | string[] | undefined
>

export type HomeSectionPreference = {
  id: HomeSectionId
  visible: boolean
}

const HOME_SECTION_IDS = new Set<string>(
  HOME_SECTIONS.map((section) => section.id)
)

const JOINED_HOME_SECTIONS = new Set<HomeSectionId>([
  "overview",
  "socialLinks",
  "githubContributions",
])

/** Intro blocks stay visually joined only while they are next to each other. */
export function areHomeSectionsJoined(
  current: HomeSectionId,
  next: HomeSectionId
) {
  return JOINED_HOME_SECTIONS.has(current) && JOINED_HOME_SECTIONS.has(next)
}

function mergeMissingSections(storedOrder: HomeSectionId[]): HomeSectionId[] {
  const defaults = HOME_SECTIONS.map((section) => section.id)
  const result = [...new Set(storedOrder)]

  for (const id of defaults) {
    if (result.includes(id)) continue

    const defaultIndex = defaults.indexOf(id)
    const nextExisting = defaults
      .slice(defaultIndex + 1)
      .find((candidate) => result.includes(candidate))

    if (nextExisting) {
      result.splice(result.indexOf(nextExisting), 0, id)
      continue
    }

    const previousExisting = defaults
      .slice(0, defaultIndex)
      .reverse()
      .find((candidate) => result.includes(candidate))

    if (previousExisting) {
      result.splice(result.indexOf(previousExisting) + 1, 0, id)
    } else {
      result.push(id)
    }
  }

  return result
}

export function resolveHomeSectionLayout(
  settings: HomeSectionsSettings | null | undefined,
  includeHidden = false
): HomeSectionPreference[] {
  const storedOrder = Array.isArray(settings?.order)
    ? settings.order.filter(
        (id): id is HomeSectionId =>
          typeof id === "string" && HOME_SECTION_IDS.has(id)
      )
    : []
  const ids = mergeMissingSections(storedOrder)

  return ids
    .map((id) => ({
      id,
      visible: settings?.[id] !== false,
    }))
    .filter((section) => includeHidden || section.visible)
}
