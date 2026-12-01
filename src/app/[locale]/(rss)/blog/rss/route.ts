import { messages } from "@/i18n/messages"
import { localizedPath } from "@/i18n/metadata"
import { routing } from "@/i18n/routing"
import { escapeXml, toISODateSafe } from "@/utils/string"
import { hasLocale } from "next-intl"
import { getTranslations } from "next-intl/server"

import { SITE_INFO } from "@/config/site"
import { getPublicBlogPosts } from "@/features/content/public-content"

export const revalidate = 300
export const dynamic = "force-dynamic"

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
  const copy = messages[locale].blog
  const basePath = localizedPath(locale, "/blog")
  const itemsXml = (await getPublicBlogPosts(locale))
    .map((doc) => {
      const pubDate = toISODateSafe(doc.metadata.createdAt)
      if (!pubDate) return null
      return `<item>
          <title>${escapeXml(doc.metadata.title)}</title>
          <link>${SITE_INFO.url}${basePath}/${doc.slug}</link>
          <description>${escapeXml(doc.metadata.description || "")}</description>
          <pubDate>${pubDate}</pubDate>
        </item>`
    })
    .filter(Boolean)
    .join("\n")

  const rssFeed = `<?xml version="1.0" encoding="UTF-8" ?>
  <rss version="2.0">
    <channel>
      <title>${escapeXml(t("blog.title"))} | ${SITE_INFO.name}</title>
      <link>${SITE_INFO.url}${basePath}</link>
      <language>${locale === "zh" ? "zh-CN" : "en"}</language>
      <description>${escapeXml(t("blog.description"))}</description>
      ${itemsXml || `<item><title>${escapeXml(copy.empty.title)}</title><description>${escapeXml(copy.empty.description)}</description></item>`}
    </channel>
  </rss>`

  return new Response(rssFeed, {
    headers: { "Content-Type": "text/xml; charset=utf-8" },
  })
}
