import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { LOCALE_COOKIE_NAME } from "@/i18n/locale-cookie"
import {
  getFeatureRedirect,
  hasLocalePrefix,
  isNonLocalizedPath,
  stripLocalePrefix,
} from "@/i18n/path"
import { routing, type AppLocale } from "@/i18n/routing"
import createMiddleware from "next-intl/middleware"

const handleI18nRouting = createMiddleware(routing)

/**
 * Feature routes redirect to the home page in their own locale. Locale routing
 * runs afterwards so enabled routes receive the correct request context.
 */
export function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname

  if (isNonLocalizedPath(pathname)) {
    return NextResponse.next()
  }

  const cookieLocale = getCookieLocale(request)
  const redirectPathname = getFeatureRedirect(
    pathname,
    hasLocalePrefix(pathname) ? undefined : (cookieLocale ?? undefined)
  )

  if (redirectPathname) {
    const url = request.nextUrl.clone()
    url.pathname = redirectPathname
    return NextResponse.redirect(url, 307)
  }

  if (
    !hasLocalePrefix(pathname) &&
    cookieLocale &&
    cookieLocale !== routing.defaultLocale
  ) {
    const url = request.nextUrl.clone()
    const unlocalizedPathname = stripLocalePrefix(pathname).pathname
    url.pathname =
      unlocalizedPathname === "/"
        ? `/${cookieLocale}`
        : `/${cookieLocale}${unlocalizedPathname}`
    return NextResponse.redirect(url, 307)
  }

  // Next's standalone server can turn next-intl's default-locale rewrite into
  // an external redirect to the same path. Keep the public URL unprefixed but
  // rewrite it internally to the default locale route.
  if (!hasLocalePrefix(pathname)) {
    const url = request.nextUrl.clone()
    url.pathname =
      pathname === "/"
        ? `/${routing.defaultLocale}`
        : `/${routing.defaultLocale}${pathname}`
    return NextResponse.rewrite(url)
  }

  return handleI18nRouting(request)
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
