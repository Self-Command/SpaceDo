import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { LOCALE_COOKIE_NAME } from "@/i18n/locale-cookie"
import { hasLocalePrefix, isNonLocalizedPath } from "@/i18n/path"
import { routing, type AppLocale } from "@/i18n/routing"

export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set("x-spacedo-pathname", pathname)

  if (isNonLocalizedPath(pathname)) {
    return NextResponse.next({ request: { headers: requestHeaders } })
  }

  const cookieLocale = getCookieLocale(request)

  if (!hasLocalePrefix(pathname) && cookieLocale === "en") {
    const url = request.nextUrl.clone()
    url.pathname = pathname === "/" ? "/en" : `/en${pathname}`
    return NextResponse.redirect(url, 307)
  }

  if (hasLocalePrefix(pathname)) {
    return NextResponse.next({ request: { headers: requestHeaders } })
  }

  // The public default-locale URL stays unprefixed. The rewritten `/zh` path
  // is handled by this proxy again and intentionally falls through to `next`.
  const url = request.nextUrl.clone()
  url.pathname =
    pathname === "/"
      ? `/${routing.defaultLocale}`
      : `/${routing.defaultLocale}${pathname}`
  return NextResponse.rewrite(url, { request: { headers: requestHeaders } })
}

function getCookieLocale(request: NextRequest): AppLocale | null {
  const value = request.cookies.get(LOCALE_COOKIE_NAME)?.value
  return value === "zh" || value === "en" ? value : null
}

export const config = {
  matcher: [
    "/((?!api|trpc|preview|_next|_vercel|.*\\..*).*)",
    "/components.md",
    "/blocks.md",
    "/blog/:path*",
    "/blog.md",
    "/bookmarks.md",
    "/en/components.md",
    "/en/blocks.md",
    "/en/blog.md",
    "/en/bookmarks.md",
  ],
}
