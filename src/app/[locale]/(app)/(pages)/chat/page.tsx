import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getCustomPageMetadata, localizedPath } from "@/i18n/metadata"
import { routing } from "@/i18n/routing"
import { hasLocale } from "next-intl"
import { getTranslations } from "next-intl/server"

import { jsonLdBreadcrumbList, JsonLdScript } from "@/lib/json-ld"
import {
  PageHeading,
  PageHeadingDescription,
  PageHeadingTagline,
  PageHeadingTitle,
} from "@/components/page-heading"
import { Chat } from "@/features/chat/components/chat"
import { CONTACT_EMAIL } from "@/features/chat/config"
import { DEFAULT_CONTENT_CONFIG } from "@/features/content/content-config"
import { getPageSeo } from "@/features/page-text/data/queries"
import { getContentConfig } from "@/features/portfolio/data/queries"

export const dynamic = "force-dynamic"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()

  const copy = await getPageSeo("chat", locale)
  return getCustomPageMetadata(locale, "/chat", copy)
}

export default async function ChatPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale: requestedLocale } = await params
  if (!hasLocale(routing.locales, requestedLocale)) notFound()

  const [t, nav] = await Promise.all([
    getTranslations("chat"),
    getTranslations("nav"),
  ])
  let chatConfig = DEFAULT_CONTENT_CONFIG.chat
  try {
    chatConfig = (await getContentConfig()).chat
  } catch {
    // Keep the public page usable while the CMS database is unavailable.
  }
  const enabled =
    chatConfig.enabled &&
    Boolean(chatConfig.apiKey || process.env.OPENROUTER_API_KEY)

  return (
    <>
      <JsonLdScript
        data={jsonLdBreadcrumbList([
          {
            name: nav("home"),
            href: localizedPath(requestedLocale, "/"),
          },
          {
            name: t("meta.title"),
            href: localizedPath(requestedLocale, "/chat"),
          },
        ])}
      />

      <div className="min-h-svh">
        <PageHeading>
          <PageHeadingTagline>{t("tagline")}</PageHeadingTagline>
          <PageHeadingTitle>{t("heading")}</PageHeadingTitle>
          <PageHeadingDescription>{t("description")}</PageHeadingDescription>
        </PageHeading>

        <div className="p-4">
          <p className="font-mono text-xs text-muted-foreground">
            {t("poweredBy")}
          </p>
        </div>

        {enabled ? (
          <Chat locale={requestedLocale} />
        ) : (
          <div className="screen-line-top screen-line-bottom border-x border-line p-5">
            <h2 className="font-heading text-xl font-medium">
              {t("unavailable.title")}
            </h2>
            <p className="mt-2 max-w-xl text-sm text-muted-foreground">
              {t("unavailable.description")}
            </p>
            <p className="mt-3 font-mono text-xs text-muted-foreground">
              {t("unavailable.email", { email: CONTACT_EMAIL })}
            </p>
          </div>
        )}
      </div>
    </>
  )
}
