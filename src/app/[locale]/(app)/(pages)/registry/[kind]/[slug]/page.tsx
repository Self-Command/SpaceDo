import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getCustomPageMetadata } from "@/i18n/metadata"
import { Link } from "@/i18n/navigation"
import { routing } from "@/i18n/routing"
import { ArrowLeftIcon } from "lucide-react"
import { hasLocale } from "next-intl"
import { getTranslations, setRequestLocale } from "next-intl/server"

import { getPublicCustomRegistryEntry } from "@/features/content/registry-content"
import { getPublicFeatureFlags } from "@/features/content/site-config-content"
import { CustomComponentPreview } from "@/features/registry/components/custom-component-preview"

type RegistryKind = "block" | "component"

function parseKind(value: string): RegistryKind | null {
  return value === "block" || value === "component" ? value : null
}

export const dynamic = "force-dynamic"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ kind: string; locale: string; slug: string }>
}): Promise<Metadata> {
  const { kind: rawKind, locale, slug } = await params
  if (!hasLocale(routing.locales, locale)) return {}

  const kind = parseKind(rawKind)
  if (!kind) return {}

  const entry = await getPublicCustomRegistryEntry(locale, kind, slug)
  if (!entry) return {}

  return getCustomPageMetadata(
    locale,
    `/registry/${kind}/${slug}`,
    {
      title: entry.title || entry.name,
      description: entry.description,
    },
    "article"
  )
}

export default async function CustomRegistryPage({
  params,
}: {
  params: Promise<{ kind: string; locale: string; slug: string }>
}) {
  const { kind: rawKind, locale, slug } = await params
  if (!hasLocale(routing.locales, locale)) notFound()

  const kind = parseKind(rawKind)
  if (!kind) notFound()

  setRequestLocale(locale)
  const [entry, features, t] = await Promise.all([
    getPublicCustomRegistryEntry(locale, kind, slug),
    getPublicFeatureFlags(),
    getTranslations({ locale, namespace: "customRegistry" }),
  ])

  if (
    !entry ||
    (kind === "block" && !features.blocks) ||
    (kind === "component" && !features.components)
  ) {
    notFound()
  }

  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-8 px-4 py-8 sm:px-6">
      <Link
        href={kind === "block" ? "/blocks" : "/components"}
        className="flex w-fit items-center gap-2 text-sm text-muted-foreground transition-colors hover:text-foreground"
      >
        <ArrowLeftIcon className="size-4" />
        {kind === "block" ? t("backToBlocks") : t("backToComponents")}
      </Link>

      <header className="flex flex-col gap-3 border-b border-line pb-6">
        <span className="font-mono text-xs tracking-[0.18em] text-muted-foreground uppercase">
          {kind === "block" ? t("blockLabel") : t("componentLabel")}
        </span>
        <h1 className="text-3xl font-medium tracking-tight text-balance sm:text-4xl">
          {entry.title || entry.name}
        </h1>
        {entry.description && (
          <p className="max-w-3xl text-base/7 text-muted-foreground">
            {entry.description}
          </p>
        )}
        {entry.category && (
          <p className="font-mono text-xs text-muted-foreground">
            {t("category")}: {entry.category}
          </p>
        )}
      </header>

      <section className="flex flex-col gap-3">
        <h2 className="text-sm font-medium tracking-wide text-muted-foreground uppercase">
          {t("preview")}
        </h2>
        <CustomComponentPreview
          code={entry.sourceCode}
          height={560}
          title={entry.title || entry.name}
        />
      </section>

      <details className="group rounded-xl border border-line bg-muted/20">
        <summary className="cursor-pointer px-4 py-3 text-sm font-medium">
          {t("source")}
        </summary>
        <pre className="max-h-144 overflow-auto border-t border-line p-4 font-mono text-xs/6">
          <code>{entry.sourceCode}</code>
        </pre>
      </details>
    </div>
  )
}
