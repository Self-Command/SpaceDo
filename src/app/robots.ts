import type { MetadataRoute } from "next"

import { SITE_INFO } from "@/config/site"
import { isNoindex } from "@/lib/indexing"

export const dynamic = "force-dynamic"

export default function robots(): MetadataRoute.Robots {
  if (isNoindex()) {
    return {
      rules: [
        {
          userAgent: "*",
          disallow: "/",
        },
      ],
    }
  }

  return {
    rules: [
      {
        userAgent: "*",
        disallow: [
          "/console",
          "/zh/console",
          "/en/console",
          "/api",
          "/preview",
        ],
      },
    ],
    sitemap: `${SITE_INFO.url}/sitemap.xml`,
  }
}
