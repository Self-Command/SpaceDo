import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

import { isPathEnabled } from "@/config/features"

/**
 * Disabled sections answer 307 to the home page instead of 404, so a stale
 * link or bookmark lands somewhere useful. The pages themselves stay in the
 * repo, so flipping a flag in `src/config/features.ts` brings them back.
 */
export function proxy(request: NextRequest) {
  if (isPathEnabled(request.nextUrl.pathname)) {
    return NextResponse.next()
  }

  const url = new URL("/", request.url)
  return NextResponse.redirect(url, 307)
}

export const config = {
  matcher: [
    "/components/:path*",
    "/components",
    "/components.md",
    "/blocks/:path*",
    "/blocks",
    "/blocks.md",
    "/craft/:path*",
    "/craft",
    "/craft.md",
    "/sponsors/:path*",
    "/sponsors",
    "/blog/:path*",
    "/blog",
    "/blog.md",
    "/bookmarks/:path*",
    "/bookmarks",
    "/bookmarks.md",
    "/insights/:path*",
    "/insights",
    "/testimonials/:path*",
    "/testimonials",
    "/timeline/:path*",
    "/timeline",
  ],
}
