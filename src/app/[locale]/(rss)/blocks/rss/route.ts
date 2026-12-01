import { messages } from "@/i18n/messages"
import { localizedPath } from "@/i18n/metadata"
import { routing } from "@/i18n/routing"
import { escapeXml, toISODateSafe } from "@/utils/string"
import { hasLocale } from "next-intl"
import { getTranslations } from "next-intl/server"

import { SITE_INFO } from "@/config/site"
import { compareBlocksByCreatedAtDesc } from "@/lib/blocks"
import { blocks } from "@/registry/blocks/_registry"

export const revalidate = false
export const dynamic = "force-static"

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ locale: string }> }
) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) {
    return new Response("Not found", { status: 404 })
  }

  const t = await getTranslations({ locale, namespace: "metadata" })
  const blockCopy = messages[locale].blocks
  const basePath = localizedPath(locale, "/blocks")
  const itemsXml = blocks
    .filter((item) => item.type === "registry:block")
    .sort(compareBlocksByCreatedAtDesc)
    .map((item) => {
      const pubDate = toISODateSafe(item.meta?.createdAt)
      if (!pubDate) return null

      const copy = blockCopy.items[item.name as keyof typeof blockCopy.items]
      return `<item>
          <title>${escapeXml(copy?.title ?? item.title ?? item.name)}</title>
          <link>${SITE_INFO.url}${basePath}/${item.categories?.[0] ?? "marketing"}/${item.name}</link>
          <description>${escapeXml(copy?.description ?? item.description ?? "")}</description>
          <pubDate>${pubDate}</pubDate>
        </item>`
    })
    .filter(Boolean)
    .join("\n")

  const rssFeed = `<?xml version="1.0" encoding="UTF-8" ?>
  <rss version="2.0">
    <channel>
      <title>${escapeXml(t("blocks.title"))} | ${SITE_INFO.name}</title>
      <link>${SITE_INFO.url}${basePath}</link>
      <language>${locale === "zh" ? "zh-CN" : "en"}</language>
      <description>${escapeXml(t("blocks.description"))}</description>
      ${itemsXml}
    </channel>
  </rss>`

  return new Response(rssFeed, {
    headers: { "Content-Type": "text/xml; charset=utf-8" },
  })
}
