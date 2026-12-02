import "@/styles/globals.css"

import type { CSSProperties } from "react"
import type { Metadata, Viewport } from "next"
import { notFound } from "next/navigation"
import Script from "next/script"
import {
  getMetadataCopy,
  getSiteMetadata,
  localizedPath,
} from "@/i18n/metadata"
import { routing } from "@/i18n/routing"
import { hasLocale, NextIntlClientProvider } from "next-intl"
import { getMessages, setRequestLocale } from "next-intl/server"
import { NuqsAdapter } from "nuqs/adapters/next/app"
import type { WebSite, WithContext } from "schema-dts"

import { getTypographyCssVariables } from "@/config/fonts"
import { getImageFitCssVariables } from "@/config/image-fit"
import { getPersonJsonLd, getWebsiteJsonLdId } from "@/config/json-ld"
import { META_THEME_COLORS, SITE_INFO } from "@/config/site"
import { fontVariables } from "@/lib/fonts"
import { isNoindex } from "@/lib/indexing"
import { JsonLdScript } from "@/lib/json-ld"
import { Providers } from "@/components/providers"
import { SwarmCursors } from "@/components/swarm-cursors"
import {
  getPublicProfile,
  getPublicSocialLinks,
} from "@/features/content/public-content"
import {
  getPublicAppearance,
  getPublicFeatureFlags,
} from "@/features/content/site-config-content"

function getWebSiteJsonLd(
  locale: "zh" | "en",
  person: ReturnType<typeof getPersonJsonLd>
): WithContext<WebSite> {
  const copy = getMetadataCopy(locale, "home")
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": getWebsiteJsonLdId(locale),
    name: SITE_INFO.name,
    url: `${SITE_INFO.url}${localizedPath(locale, "/")}`,
    description: copy.description,
    inLanguage: locale === "zh" ? "zh-CN" : "en",
    author: person,
  }
}

// Thanks @shadcn-ui, @tailwindcss
const darkModeScript = String.raw`
  try {
    if (localStorage.theme === 'dark' || ((!('theme' in localStorage) || localStorage.theme === 'system') && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      document.querySelector('meta[name="theme-color"]').setAttribute('content', '${META_THEME_COLORS.dark}')
    }
  } catch (_) {}

  try {
    if (/(Mac|iPhone|iPod|iPad)/i.test(navigator.platform)) {
      document.documentElement.classList.add('os-macos')
    }
  } catch (_) {}
`

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params

  if (!hasLocale(routing.locales, locale)) {
    notFound()
  }

  const metadata = await getSiteMetadata(locale)
  return isNoindex()
    ? { ...metadata, robots: { index: false, follow: false } }
    : metadata
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: META_THEME_COLORS.light,
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale: requestedLocale } = await params

  if (!hasLocale(routing.locales, requestedLocale)) {
    notFound()
  }

  const locale = requestedLocale
  setRequestLocale(locale)
  const [loadedMessages, profile, socialLinks, appearance, features] =
    await Promise.all([
      getMessages({ locale }),
      getPublicProfile(locale),
      getPublicSocialLinks(),
      getPublicAppearance(),
      getPublicFeatureFlags(),
    ])
  const person = getPersonJsonLd(profile, socialLinks)

  return (
    <html
      lang={locale === "zh" ? "zh-CN" : "en"}
      className={fontVariables}
      data-cover-grayscale={appearance.grayscaleCovers ? "true" : "false"}
      style={
        {
          ...getTypographyCssVariables(appearance.typography),
          ...getImageFitCssVariables(appearance.imageFit),
        } as CSSProperties
      }
      suppressHydrationWarning
    >
      <head>
        <script
          type="text/javascript"
          dangerouslySetInnerHTML={{ __html: darkModeScript }}
        />
        {/*
          Thanks @tailwindcss. We inject the script via the `<Script/>` tag again,
          since we found the regular `<script>` tag to not execute when rendering a not-found page.
         */}
        <Script src={`data:text/javascript;base64,${btoa(darkModeScript)}`} />
        <script
          type="text/javascript"
          dangerouslySetInnerHTML={{
            __html: `
              try {
                var value = localStorage.getItem('sidebarOpen');
                document.documentElement.dataset.sidebarOpen = JSON.parse(value || 'true');
              } catch(_) {}
            `,
          }}
        />
        <JsonLdScript data={getWebSiteJsonLd(locale, person)} />
      </head>

      <body>
        <NextIntlClientProvider
          locale={locale}
          messages={{
            common: loadedMessages.common,
            nav: loadedMessages.nav,
            home: loadedMessages.home,
            portfolio: loadedMessages.portfolio,
            blocks: loadedMessages.blocks,
            blog: loadedMessages.blog,
            bookmarks: loadedMessages.bookmarks,
            testimonials: loadedMessages.testimonials,
            a11y: loadedMessages.a11y,
            sound: loadedMessages.sound,
            resume: loadedMessages.resume,
            wakatime: loadedMessages.wakatime,
            chat: loadedMessages.chat,
            admin: loadedMessages.admin,
          }}
          timeZone="Asia/Shanghai"
        >
          <Providers features={features}>
            <NuqsAdapter>{children}</NuqsAdapter>
            <SwarmCursors />
          </Providers>
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
