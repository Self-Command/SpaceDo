import { SITE_INFO } from "@/config/site"
import { getSiteSeo } from "@/features/page-text/data/queries"

export const revalidate = 300
export const dynamic = "force-dynamic"

export async function GET() {
  const site = await getSiteSeo("zh").catch(() => null)
  const manifest = {
    short_name: site?.manifestShortName || SITE_INFO.name,
    name: site?.manifestName || SITE_INFO.name,
    description: site?.manifestDescription || SITE_INFO.description,
    icons: [
      {
        src: site?.icon192Url || "/brand/icon.svg",
        type: site?.icon192Url ? "image/png" : "image/svg+xml",
        sizes: site?.icon192Url ? "192x192" : "any",
        purpose: "any",
      },
      {
        src: site?.icon192Url || "/brand/icon-192.png",
        type: "image/png",
        sizes: "192x192",
        purpose: "any",
      },
      {
        src: site?.icon512Url || "/brand/icon-512.png",
        type: "image/png",
        sizes: "512x512",
        purpose: "any",
      },
      {
        src: site?.maskableUrl || "/brand/maskable-512.png",
        type: "image/png",
        sizes: "512x512",
        purpose: "maskable",
      },
    ],
    id: "/?utm_source=pwa",
    start_url: "/?utm_source=pwa",
    display: "standalone",
    scope: "/",
    theme_color: site?.manifestThemeColor || "#ffffff",
    background_color: site?.manifestBackgroundColor || "#09090b",
    lang: site?.manifestLang || "zh-CN",
  }

  return Response.json(manifest, {
    headers: {
      "Content-Type": "application/manifest+json; charset=utf-8",
    },
  })
}
