export type BlockCopy = {
  title: string
  description: string
}

type BlockName =
  | "blog-01"
  | "blog-02"
  | "experience-01"
  | "hero-01"
  | "login-01"
  | "metrics-01"
  | "not-found-01"
  | "social-links-01"
  | "social-proof-01"
  | "social-proof-02"
  | "team-01"
  | "tech-stack-01"
  | "testimonials-01"
  | "testimonials-02"

type BlockCategory = "application" | "ecommerce" | "marketing"

type BlockMessageKey =
  | `items.${BlockName}.title`
  | `items.${BlockName}.description`
  | `categories.${BlockCategory}`

type BlockTranslator = (key: BlockMessageKey) => string

export function getBlockCopy(
  t: BlockTranslator,
  name: string
): BlockCopy | undefined {
  switch (name) {
    case "login-01":
      return {
        title: t("items.login-01.title"),
        description: t("items.login-01.description"),
      }
    case "hero-01":
      return {
        title: t("items.hero-01.title"),
        description: t("items.hero-01.description"),
      }
    case "blog-01":
      return {
        title: t("items.blog-01.title"),
        description: t("items.blog-01.description"),
      }
    case "blog-02":
      return {
        title: t("items.blog-02.title"),
        description: t("items.blog-02.description"),
      }
    case "testimonials-01":
      return {
        title: t("items.testimonials-01.title"),
        description: t("items.testimonials-01.description"),
      }
    case "testimonials-02":
      return {
        title: t("items.testimonials-02.title"),
        description: t("items.testimonials-02.description"),
      }
    case "experience-01":
      return {
        title: t("items.experience-01.title"),
        description: t("items.experience-01.description"),
      }
    case "team-01":
      return {
        title: t("items.team-01.title"),
        description: t("items.team-01.description"),
      }
    case "metrics-01":
      return {
        title: t("items.metrics-01.title"),
        description: t("items.metrics-01.description"),
      }
    case "social-links-01":
      return {
        title: t("items.social-links-01.title"),
        description: t("items.social-links-01.description"),
      }
    case "social-proof-01":
      return {
        title: t("items.social-proof-01.title"),
        description: t("items.social-proof-01.description"),
      }
    case "social-proof-02":
      return {
        title: t("items.social-proof-02.title"),
        description: t("items.social-proof-02.description"),
      }
    case "tech-stack-01":
      return {
        title: t("items.tech-stack-01.title"),
        description: t("items.tech-stack-01.description"),
      }
    case "not-found-01":
      return {
        title: t("items.not-found-01.title"),
        description: t("items.not-found-01.description"),
      }
    default:
      return undefined
  }
}

export function getBlockCategoryLabel(
  t: BlockTranslator,
  name: string
): string | undefined {
  switch (name) {
    case "marketing":
      return t("categories.marketing")
    case "application":
      return t("categories.application")
    case "ecommerce":
      return t("categories.ecommerce")
    default:
      return undefined
  }
}
