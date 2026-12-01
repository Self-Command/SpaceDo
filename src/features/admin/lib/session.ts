import "server-only"

import { cache } from "react"
import { headers } from "next/headers"
import { isLocale } from "@/i18n/config"
import { redirect } from "@/i18n/navigation"
import { getLocale } from "next-intl/server"

import { getAuth } from "@/lib/auth"
import { isAdminConfigured } from "@/lib/env"

import { CONSOLE_LOGIN_PATH } from "./paths"

export const getAdminSession = cache(async () => {
  const requestHeaders = await headers()

  if (!isAdminConfigured()) return null

  return getAuth().api.getSession({ headers: requestHeaders })
})

export async function requireAdmin() {
  const session = await getAdminSession()

  if (!session) {
    const requestedLocale = await getLocale()
    const locale = isLocale(requestedLocale) ? requestedLocale : "zh"
    redirect({ href: CONSOLE_LOGIN_PATH, locale })
    throw new Error("Unauthorized")
  }

  return session
}
