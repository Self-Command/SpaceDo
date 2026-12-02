import "server-only"

import { FEATURES } from "@/config/features"
import { MAIN_NAV, MOBILE_NAV, MORE_NAV, type SiteNavItem } from "@/config/site"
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

export type PublicNavItem = SiteNavItem & {
  title?: string
}

export type NavigationOverride = {
  footer?: unknown[]
  main?: unknown[]
  mobile?: unknown[]
  more?: unknown[]
}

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
  links?: unknown[]
  title?: string
}

export type PublicFooter = {
  columns: FooterColumn[]
  copyright?: string
  description?: string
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
    username?: string
  }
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

function normalizeNavItem(value: unknown): PublicNavItem | null {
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

  const title = textValue(value.title) ?? textValue(value.label)

  return {
    key: key as SiteNavItem["key"],
    href,
    ...(title ? { title } : {}),
  }
}

function resolveNavigation(
  value: unknown,
  fallback: SiteNavItem[]
): PublicNavItem[] {
  if (!Array.isArray(value)) return fallback.map((item) => ({ ...item }))

  return value
    .map(normalizeNavItem)
    .filter((item): item is PublicNavItem => item !== null)
}

function normalizeFooterLink(value: unknown): FooterLink | null {
  if (!isRecord(value) || value.enabled === false) return null

  const href = textValue(value.href) ?? textValue(value.url)
  const label =
    textValue(value.label) ??
    textValue(value.title) ??
    textValue(value.name) ??
    href

  if (!href || !label || !isSafeHref(href)) return null

  return { href, label }
}

function normalizeFooterLinks(value: unknown) {
  if (!Array.isArray(value)) return undefined

  return value
    .map(normalizeFooterLink)
    .filter((link): link is FooterLink => link !== null)
}

function normalizeFooterColumn(value: unknown): FooterColumn | null {
  if (!isRecord(value)) return null

  const title =
    textValue(value.title) ?? textValue(value.label) ?? textValue(value.name)
  const body = textValue(value.body) ?? textValue(value.text)
  const links = normalizeFooterLinks(value.links) ?? []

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

export async function getPublicNavigation() {
  const overrides = await getSiteConfigValue<unknown>(
    SITE_CONFIG_KEYS.navigation
  ).catch(() => null)
  const config = isRecord(overrides)
    ? (overrides as NavigationOverride)
    : undefined

  return {
    main: resolveNavigation(config?.main, MAIN_NAV),
    more: resolveNavigation(config?.more, MORE_NAV),
    mobile: resolveNavigation(config?.mobile, MOBILE_NAV),
    footer: normalizeFooterLinks(config?.footer) ?? [],
  }
}

export async function getPublicFooter() {
  const value = await getSiteConfigValue<unknown>(
    SITE_CONFIG_KEYS.footer
  ).catch(() => null)

  if (!isRecord(value)) return null

  const columns = Array.isArray(value.columns)
    ? value.columns
        .map(normalizeFooterColumn)
        .filter((column): column is FooterColumn => column !== null)
    : []
  const links = normalizeFooterLinks(value.links)
  const title = textValue(value.title)
  const description = textValue(value.description)
  const copyright = textValue(value.copyright)

  if (!title && !description && !copyright && !links && columns.length === 0) {
    return null
  }

  return {
    columns,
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

  if (!Array.isArray(overrides) || overrides.length === 0) {
    return defaultNumbers()
  }

  const configured = new Map<string, PublicNumber>()
  const hidden = new Set<string>()

  for (const entry of overrides) {
    if (!isRecord(entry)) continue

    const key = textValue(entry.key)
    if (!key) continue

    if (entry.visible === false) {
      hidden.add(key)
      continue
    }

    const value = numberValue(entry.value)
    if (value === null) continue

    const label = textValue(entry.label)
    const source = textValue(entry.source)
    const order =
      typeof entry.order === "number" && Number.isFinite(entry.order)
        ? entry.order
        : configured.size

    configured.set(key, {
      key,
      value,
      order,
      ...(label ? { label } : {}),
      ...(source ? { source } : {}),
    })
  }

  const defaults = defaultNumbers().filter((entry) => !hidden.has(entry.key))
  const defaultKeys = new Set(defaults.map((entry) => entry.key))
  const extras = [...configured.values()].filter(
    (entry) => !defaultKeys.has(entry.key)
  )

  return [...defaults, ...extras]
    .map((entry) => configured.get(entry.key) ?? entry)
    .sort((a, b) => a.order - b.order)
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
