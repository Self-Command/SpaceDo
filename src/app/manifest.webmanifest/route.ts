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
        src: "/brand/icon.svg",
        type: "image/svg+xml",
        sizes: "any",
        purpose: "any",
      },
      {
        src: "/brand/icon-192.png",
        type: "image/png",
        sizes: "192x192",
        purpose: "any",
      },
      {
        src: "/brand/icon-512.png",
        type: "image/png",
        sizes: "512x512",
        purpose: "any",
      },
      {
        src: "/brand/maskable-512.png",
        type: "image/png",
        sizes: "512x512",
        purpose: "maskable",
      },
    ],
    id: "/?utm_source=pwa",
    start_url: "/?utm_source=pwa",
    display: "standalone",
    scope: "/",
  }

  return Response.json(manifest, {
    headers: {
      "Content-Type": "application/manifest+json; charset=utf-8",
    },
  })
}
