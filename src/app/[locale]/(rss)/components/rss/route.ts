import { localizedPath } from "@/i18n/metadata"
import { routing } from "@/i18n/routing"
import { escapeXml, toISODateSafe } from "@/utils/string"
import { hasLocale } from "next-intl"

import { SITE_INFO } from "@/config/site"
import { getComponentDocs } from "@/features/doc/data/documents"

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

  const basePath = localizedPath(locale, "/components")
  const itemsXml = getComponentDocs(locale)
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
      <title>Components | ${SITE_INFO.name}</title>
      <link>${SITE_INFO.url}${basePath}</link>
      <language>${locale === "zh" ? "zh-CN" : "en"}</language>
      <description>Pixel-perfect, uniquely crafted.</description>
      ${itemsXml}
    </channel>
  </rss>`

  return new Response(rssFeed, {
    headers: { "Content-Type": "text/xml; charset=utf-8" },
  })
}
