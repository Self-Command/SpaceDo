import { messages } from "@/i18n/messages"
import { escapeXml, toISODateSafe } from "@/utils/string"

import { SITE_INFO } from "@/config/site"
import { getComponentDocs } from "@/features/doc/data/documents"

export const revalidate = false
export const dynamic = "force-static"

export function GET() {
  const copy = messages.zh.metadata.components
  const itemsXml = getComponentDocs("zh")
    .map((doc) => {
      const pubDate = toISODateSafe(doc.metadata.createdAt)
      if (!pubDate) return null
      return `<item>
          <title>${escapeXml(doc.metadata.title)}</title>
          <link>${SITE_INFO.url}/components/${doc.slug}</link>
          <description>${escapeXml(doc.metadata.description || "")}</description>
          <pubDate>${pubDate}</pubDate>
        </item>`
    })
    .filter(Boolean)
    .join("\n")

  const rssFeed = `<?xml version="1.0" encoding="UTF-8" ?>
  <rss version="2.0">
    <channel>
      <title>${escapeXml(copy.title)} | ${SITE_INFO.name}</title>
      <link>${SITE_INFO.url}/components</link>
      <language>zh-CN</language>
      <description>${escapeXml(copy.description)}</description>
      ${itemsXml}
    </channel>
  </rss>`

  return new Response(rssFeed, {
    headers: {
      "Content-Type": "text/xml",
    },
  })
}
