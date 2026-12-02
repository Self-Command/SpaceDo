import "server-only"

import type { AppLocale } from "@/i18n/routing"

import { FEATURES } from "@/config/features"
import { resolveFontChoice, type TypographySettings } from "@/config/fonts"
import {
  resolveImageFitSettings,
  type ImageFitSettings,
} from "@/config/image-fit"
import {
  FOOTER_ITEMS,
  HEADER_ACTIONS,
  MAIN_NAV,
  MOBILE_NAV,
  MORE_NAV,
  type SiteFooterItemKey,
  type SiteHeaderAction,
  type SiteHeaderActionKey,
  type SiteNavItem,
} from "@/config/site"
import { NUMBERS } from "@/features/portfolio/data/numbers"
import { RECOGNITION } from "@/features/portfolio/data/recognition"
import type { RecognitionEntry } from "@/features/portfolio/types/recognition"
import {
  getSiteConfigValue,
  SITE_CONFIG_KEYS,
} from "@/features/site-config/values"

const NAV_KEYS = new Set<SiteNavItem["key"]>([
  "home",
  "blog",
  "bookmarks",
  "insights",
  "testimonials",
  "timeline",
  "stats",
  "resume",
  "chat",
])

const RECOGNITION_KINDS = new Set<RecognitionEntry["kind"]>([
  "award",
  "certificate",
  "trademark",
  "copyright",
])

const HEADER_ACTION_KEYS = new Set<SiteHeaderActionKey>([
  "command",
  "github",
  "language",
  "sound",
  "theme",
])

const FOOTER_ITEM_KEYS = new Set<SiteFooterItemKey>([
  "craftedBy",
  "build",
  "date",
  "registry",
  "deployedOn",
  "sourceCode",
  "license",
  "typeface",
  "stack",
  "analytics",
  "forAgents",
  "inspiredBy",
  "links",
  "approvedBy",
  "custom",
])

export type PublicNavItem = SiteNavItem & {
  title?: string
}

export type NavigationOverride = {
  actions?: unknown[]
  main?: unknown[]
  mobile?: unknown[]
  moreLabelEn?: string
  moreLabelZh?: string
  more?: unknown[]
}

export type PublicHeaderAction = SiteHeaderAction

export type NumberOverride = {
  key: string
  label?: string
  order?: number
  source?: string
  value: number | string
  visible?: boolean
}

export type PublicNumber = {
  key: string
  label?: string
  order: number
  source?: string
  value: number
}

export type FooterLink = {
  href: string
  label: string
}

export type FooterColumn = {
  body?: string
  links: FooterLink[]
  title: string
}

export type FooterOverride = {
  columns?: unknown[]
  copyright?: string
  description?: string
  items?: unknown[]
  links?: unknown[]
  title?: string
}

export type PublicFooterItem = {
  href?: string
  key: SiteFooterItemKey
  label?: string
  value?: string
}

export type PublicFooter = {
  columns: FooterColumn[]
  copyright?: string
  description?: string
  items: PublicFooterItem[]
  links?: FooterLink[]
  title?: string
}

export type IntegrationOverride = {
  githubContributions?: {
    enabled?: boolean
    endpoint?: string
  }
  insights?: {
    enabled?: boolean
    endpoint?: string
    projectId?: string
  }
  wakatime?: {
    enabled?: boolean
  }
}

export type PublicAppearance = {
  grayscaleCovers: boolean
  imageFit: ImageFitSettings
  typography: TypographySettings
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value)
}

function textValue(value: unknown) {
  return typeof value === "string" && value.trim() ? value.trim() : undefined
}

function isSafeHref(href: string) {
  return (
    (href.startsWith("/") && !href.startsWith("//")) ||
    /^https?:\/\//i.test(href)
  )
}

function normalizeNavItem(
  value: unknown,
  locale: AppLocale
): PublicNavItem | null {
  if (!isRecord(value) || value.enabled === false) return null

  const key = textValue(value.key)
  const href = textValue(value.href)
  if (
    !key ||
    !NAV_KEYS.has(key as SiteNavItem["key"]) ||
    !href ||
    !isSafeHref(href)
  ) {
    return null
  }

  const title =
    locale === "en"
      ? (textValue(value.titleEn) ??
        textValue(value.labelEn) ??
        textValue(value.title) ??
        textValue(value.label))
      : (textValue(value.titleZh) ??
        textValue(value.labelZh) ??
        textValue(value.title) ??
        textValue(value.label))

  return {
    key: key as SiteNavItem["key"],
    href,
    ...(title ? { title } : {}),
  }
}

function resolveNavigation(
  value: unknown,
  fallback: SiteNavItem[],
  locale: AppLocale
): PublicNavItem[] {
  if (!Array.isArray(value)) return fallback.map((item) => ({ ...item }))

  return value
    .map((item) => normalizeNavItem(item, locale))
    .filter((item): item is PublicNavItem => item !== null)
}

function resolveHeaderActions(value: unknown): PublicHeaderAction[] {
  if (!Array.isArray(value)) return HEADER_ACTIONS.map((item) => ({ ...item }))

  return value.flatMap((item) => {
    if (!isRecord(item) || item.enabled === false) return []

    const key = textValue(item.key) as SiteHeaderActionKey | undefined
    return key && HEADER_ACTION_KEYS.has(key) ? [{ key }] : []
  })
}

function normalizeFooterLink(
  value: unknown,
  locale: AppLocale
): FooterLink | null {
  if (!isRecord(value) || value.enabled === false) return null

  const href = textValue(value.href) ?? textValue(value.url)
  const label =
    (locale === "en"
      ? (textValue(value.labelEn) ?? textValue(value.titleEn))
      : (textValue(value.labelZh) ?? textValue(value.titleZh))) ??
    textValue(value.label) ??
    textValue(value.title) ??
    textValue(value.name) ??
    href

  if (!href || !label || !isSafeHref(href)) return null

  return { href, label }
}

function normalizeFooterLinks(value: unknown, locale: AppLocale) {
  if (!Array.isArray(value)) return undefined

  return value
    .map((link) => normalizeFooterLink(link, locale))
    .filter((link): link is FooterLink => link !== null)
}

function normalizeFooterItem(
  value: unknown,
  locale: AppLocale
): PublicFooterItem | null {
  if (!isRecord(value) || value.enabled === false) return null

  const key = textValue(value.key) as SiteFooterItemKey | undefined
  if (!key || !FOOTER_ITEM_KEYS.has(key)) return null

  const label =
    (locale === "en"
      ? (textValue(value.labelEn) ?? textValue(value.titleEn))
      : (textValue(value.labelZh) ?? textValue(value.titleZh))) ??
    textValue(value.label) ??
    textValue(value.title)
  const itemValue =
    (locale === "en"
      ? (textValue(value.valueEn) ?? textValue(value.descriptionEn))
      : (textValue(value.valueZh) ?? textValue(value.descriptionZh))) ??
    textValue(value.value) ??
    textValue(value.description)
  const href = textValue(value.href) ?? textValue(value.url)

  return {
    key,
    ...(label ? { label } : {}),
    ...(itemValue ? { value: itemValue } : {}),
    ...(href && isSafeHref(href) ? { href } : {}),
  }
}

function resolveFooterItems(value: unknown, locale: AppLocale) {
  if (!Array.isArray(value)) return FOOTER_ITEMS.map((item) => ({ ...item }))

  return value
    .map((item) => normalizeFooterItem(item, locale))
    .filter((item): item is PublicFooterItem => item !== null)
}

function normalizeFooterColumn(
  value: unknown,
  locale: AppLocale
): FooterColumn | null {
  if (!isRecord(value) || value.enabled === false) return null

  const title =
    (locale === "en"
      ? (textValue(value.titleEn) ?? textValue(value.labelEn))
      : (textValue(value.titleZh) ?? textValue(value.labelZh))) ??
    textValue(value.title) ??
    textValue(value.label) ??
    textValue(value.name)
  const body =
    (locale === "en" ? textValue(value.bodyEn) : textValue(value.bodyZh)) ??
    textValue(value.body) ??
    textValue(value.text)
  const links = normalizeFooterLinks(value.links, locale) ?? []

  if (!title && !body && links.length === 0) return null

  return {
    title: title ?? "",
    links,
    ...(body ? { body } : {}),
  }
}

function numberValue(value: unknown) {
  const parsed =
    typeof value === "number"
      ? value
      : typeof value === "string"
        ? Number(value.replaceAll(",", "").trim())
        : Number.NaN

  return Number.isFinite(parsed) ? parsed : null
}

function defaultNumbers(): PublicNumber[] {
  return Object.entries(NUMBERS)
    .filter((entry): entry is [string, number] => {
      return typeof entry[1] === "number" && Number.isFinite(entry[1])
    })
    .map(([key, value], order) => ({ key, value, order }))
}

function isRecognitionEntry(value: unknown): value is RecognitionEntry {
  if (!isRecord(value)) return false

  const kind = textValue(value.kind) as RecognitionEntry["kind"] | undefined
  if (
    !kind ||
    !RECOGNITION_KINDS.has(kind) ||
    !textValue(value.key) ||
    !textValue(value.date)
  ) {
    return false
  }

  return kind === "award" ? isRecord(value.award) : isRecord(value.credential)
}

export async function getPublicFeatureFlags() {
  const overrides = await getSiteConfigValue<unknown>(
    SITE_CONFIG_KEYS.features
  ).catch(() => null)

  if (!isRecord(overrides)) return { ...FEATURES }

  const validOverrides = Object.fromEntries(
    Object.entries(overrides).filter((entry) => typeof entry[1] === "boolean")
  )

  return { ...FEATURES, ...validOverrides }
}

export async function getPublicNavigation(locale: AppLocale) {
  const overrides = await getSiteConfigValue<unknown>(
    SITE_CONFIG_KEYS.navigation
  ).catch(() => null)
  const config = isRecord(overrides)
    ? (overrides as NavigationOverride)
    : undefined

  return {
    actions: resolveHeaderActions(config?.actions),
    main: resolveNavigation(config?.main, MAIN_NAV, locale),
    moreLabel:
      locale === "en"
        ? (textValue(config?.moreLabelEn) ?? textValue(config?.moreLabelZh))
        : (textValue(config?.moreLabelZh) ?? textValue(config?.moreLabelEn)),
    more: resolveNavigation(config?.more, MORE_NAV, locale),
    mobile: resolveNavigation(config?.mobile, MOBILE_NAV, locale),
  }
}

export async function getPublicFooter(locale: AppLocale) {
  const value = await getSiteConfigValue<unknown>(
    SITE_CONFIG_KEYS.footer
  ).catch(() => null)

  if (!isRecord(value)) return null

  const columns = Array.isArray(value.columns)
    ? value.columns
        .map((column) => normalizeFooterColumn(column, locale))
        .filter((column): column is FooterColumn => column !== null)
    : []
  const links = normalizeFooterLinks(value.links, locale)
  const items = resolveFooterItems(value.items, locale)
  const title =
    locale === "en"
      ? (textValue(value.titleEn) ?? textValue(value.title))
      : (textValue(value.titleZh) ?? textValue(value.title))
  const description =
    locale === "en"
      ? (textValue(value.descriptionEn) ?? textValue(value.description))
      : (textValue(value.descriptionZh) ?? textValue(value.description))
  const copyright = textValue(value.copyright)

  return {
    columns,
    items,
    ...(copyright ? { copyright } : {}),
    ...(description ? { description } : {}),
    ...(links ? { links } : {}),
    ...(title ? { title } : {}),
  } satisfies PublicFooter
}

export async function getPublicNumbers() {
  const overrides = await getSiteConfigValue<unknown>(
    SITE_CONFIG_KEYS.numbers
  ).catch(() => null)

  if (!Array.isArray(overrides)) {
    return defaultNumbers()
  }

  if (overrides.length === 0) return []

  const defaults = new Map(defaultNumbers().map((entry) => [entry.key, entry]))
  const configured: PublicNumber[] = []

  for (const entry of overrides) {
    if (!isRecord(entry)) continue

    const key = textValue(entry.key)
    if (!key) continue

    if (entry.visible === false) continue

    const value = numberValue(entry.value)
    if (value === null) continue

    const fallback = defaults.get(key)
    const label = textValue(entry.label) ?? fallback?.label
    const source = textValue(entry.source) ?? fallback?.source
    configured.push({
      key,
      value,
      order: configured.length,
      ...(label ? { label } : {}),
      ...(source ? { source } : {}),
    })
  }

  return configured
}

export async function getPublicRecognition() {
  const entries = await getSiteConfigValue<unknown>(
    SITE_CONFIG_KEYS.recognition
  ).catch(() => null)

  if (!Array.isArray(entries)) return RECOGNITION

  return entries.filter(isRecognitionEntry)
}

export async function getPublicIntegrations() {
  return (
    (await getSiteConfigValue<IntegrationOverride>(
      SITE_CONFIG_KEYS.integrations
    ).catch(() => null)) ?? {}
  )
}

export async function getPublicAppearance(): Promise<PublicAppearance> {
  const value = await getSiteConfigValue<unknown>(
    SITE_CONFIG_KEYS.appearance
  ).catch(() => null)
  const config = isRecord(value) ? value : {}
  const typography = isRecord(config.typography) ? config.typography : {}

  return {
    grayscaleCovers: config.grayscaleCovers === true,
    imageFit: resolveImageFitSettings(config.imageFit),
    typography: {
      display: resolveFontChoice("display", textValue(typography.display)).id,
      logo: resolveFontChoice("logo", textValue(typography.logo)).id,
      mono: resolveFontChoice("mono", textValue(typography.mono)).id,
      sans: resolveFontChoice("sans", textValue(typography.sans)).id,
      signature: resolveFontChoice("signature", textValue(typography.signature))
        .id,
    },
  }
}
