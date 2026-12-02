import { localizedPath } from "@/i18n/path"
import type { AppLocale } from "@/i18n/routing"
import type { Person } from "schema-dts"

import { SITE_INFO } from "@/config/site"
import { SOCIAL_LINKS } from "@/features/portfolio/data/social-links"
import { USER } from "@/features/portfolio/data/user"

/**
 * Stable @id anchors so Google can merge JSON-LD nodes across separate
 * <script> blocks (and pages) into a single entity in the Knowledge Graph.
 * The "#fragment" keeps each node id distinct from the page URL itself.
 */
export const JSON_LD_ID = {
  website: `${SITE_INFO.url}/#website`,
  person: `${SITE_INFO.url}/#person`,
} as const

export function getWebsiteJsonLdId(locale: AppLocale) {
  return `${SITE_INFO.url}${localizedPath(locale, "/")}#website`
}

export const personJsonLd: Person = {
  "@type": "Person",
  "@id": JSON_LD_ID.person,
  name: USER.displayName,
  givenName: USER.firstName,
  familyName: USER.lastName,
  alternateName: [USER.username],
  identifier: USER.username,
  description: SITE_INFO.description,
  jobTitle: USER.jobTitle,
  image: USER.avatar,
  url: SITE_INFO.url,
  // Public profiles opt in via their `sameAs` flag (Knowledge Graph).
  sameAs: SOCIAL_LINKS.filter((link) => link.sameAs).map((link) => link.href),
}

export function getPersonJsonLd(
  profile: {
    avatar: string
    bio: string
    displayName: string
    firstName: string
    jobTitle: string
    lastName: string
    username: string
    website: string
  },
  socialLinks: Array<{ sameAs: boolean; url: string }>
): Person {
  return {
    "@type": "Person",
    "@id": JSON_LD_ID.person,
    name: profile.displayName || profile.username || SITE_INFO.name,
    givenName: profile.firstName,
    familyName: profile.lastName,
    alternateName: profile.username ? [profile.username] : [],
    identifier: profile.username,
    description: profile.bio || SITE_INFO.description,
    jobTitle: profile.jobTitle,
    image: profile.avatar || SITE_INFO.ogImage,
    url: profile.website || SITE_INFO.url,
    sameAs: socialLinks.filter((link) => link.sameAs).map((link) => link.url),
  }
}
