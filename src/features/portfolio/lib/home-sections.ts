/**
 * Optional home page sections, in display order. Each can be hidden in the
 * admin settings; sections without content are hidden automatically.
 */
export const HOME_SECTIONS = [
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
  const ids = [
    ...new Set<HomeSectionId>([
      ...storedOrder,
      ...HOME_SECTIONS.map((section) => section.id),
    ]),
  ]

  return ids
    .map((id) => ({ id, visible: settings?.[id] !== false }))
    .filter((section) => includeHidden || section.visible)
}
