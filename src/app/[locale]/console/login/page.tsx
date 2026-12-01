import type { Metadata } from "next"
import NextLink from "next/link"
import { isLocale } from "@/i18n/config"
import { Link, redirect } from "@/i18n/navigation"
import { getLocale, getTranslations } from "next-intl/server"

import { isAdminDevLoginEnabled } from "@/lib/env"
import { BrandMark } from "@/components/brand-mark"
import { SignInWithGitHub } from "@/features/admin/components/sign-in-with-github"
import { getAdminPageMetadata } from "@/features/admin/lib/metadata"
import {
  CONSOLE_BASE_PATH,
  CONSOLE_DEV_LOGIN_PATH,
} from "@/features/admin/lib/paths"
import { getAdminSession } from "@/features/admin/lib/session"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  return {
    ...(await getAdminPageMetadata((await params).locale, "signIn")),
    robots: { index: false, follow: false },
  }
}

export default async function AdminLoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const locale = await getLocale()
  const activeLocale = isLocale(locale) ? locale : "zh"
  const session = await getAdminSession()

  if (session) {
    redirect({ href: CONSOLE_BASE_PATH, locale: activeLocale })
  }

  const { error } = await searchParams
  const t = await getTranslations("admin")
  const isGithubConfigured = Boolean(
    process.env.GITHUB_CLIENT_ID?.trim() &&
    process.env.GITHUB_CLIENT_SECRET?.trim()
  )
  const isDevLogin = isAdminDevLoginEnabled()

  return (
    <div className="grid min-h-svh place-items-center px-2">
      <div className="w-full max-w-sm border-x border-line">
        <div className="screen-line-top screen-line-bottom">
          <div className="stripe-divider h-8" />
        </div>

        <div className="flex flex-col items-center gap-6 px-6 py-10">
          <Link href="/" aria-label={t("login.home")}>
            <BrandMark className="size-8" />
          </Link>

          <div className="flex flex-col items-center gap-1 text-center">
            <h1 className="font-heading text-2xl font-medium tracking-tight">
              {t("login.title")}
            </h1>
            <p className="text-sm text-muted-foreground">
              {t("login.description")}
            </p>
          </div>

          {error && (
            <p
              role="alert"
              className="w-full rounded-lg border border-destructive/30 bg-destructive/5 px-3 py-2 text-center text-sm text-destructive"
            >
              {error === "not_allowed" ? t("login.denied") : t("login.failed")}
            </p>
          )}

          <SignInWithGitHub disabled={!isGithubConfigured} />

          {!isGithubConfigured && !isDevLogin && (
            <p className="text-center font-mono text-xs text-muted-foreground">
              {t("login.notConfigured")}
            </p>
          )}

          {isDevLogin && (
            <div className="flex w-full flex-col items-center gap-2">
              <NextLink
                href={CONSOLE_DEV_LOGIN_PATH}
                prefetch={false}
                className="text-sm font-medium underline-offset-4 hover:underline"
              >
                {t("login.devLogin")}
              </NextLink>
              <p className="text-center text-xs text-muted-foreground">
                {t("login.devLoginHint")}
              </p>
            </div>
          )}
        </div>

        <div className="screen-line-top screen-line-bottom">
          <div className="stripe-divider h-8" />
        </div>
      </div>
    </div>
  )
}
