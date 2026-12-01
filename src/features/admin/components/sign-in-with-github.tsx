"use client"

import { useState } from "react"
import type { AppLocale } from "@/i18n/routing"
import { useLocale, useTranslations } from "next-intl"

import { authClient } from "@/lib/auth-client"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { GitHubIcon } from "@/components/icons"

import {
  CONSOLE_BASE_PATH,
  CONSOLE_LOGIN_PATH,
  consolePath,
} from "../lib/paths"

export function SignInWithGitHub({ disabled }: { disabled?: boolean }) {
  const t = useTranslations("admin")
  const locale = useLocale() as AppLocale
  const [pending, setPending] = useState(false)

  const signIn = async () => {
    setPending(true)

    const { error } = await authClient.signIn.social({
      provider: "github",
      callbackURL: consolePath(locale, CONSOLE_BASE_PATH),
      errorCallbackURL: consolePath(locale, CONSOLE_LOGIN_PATH),
    })

    if (error) setPending(false)
  }

  return (
    <Button
      className="w-full"
      size="lg"
      onClick={signIn}
      disabled={disabled || pending}
    >
      {pending ? <Spinner /> : <GitHubIcon />}
      {t("login.github")}
    </Button>
  )
}
