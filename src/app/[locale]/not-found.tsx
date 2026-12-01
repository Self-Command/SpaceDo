import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import { NotFound as PageNotFound } from "@/components/not-found"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale: requestedLocale } = await params
  const locale = requestedLocale === "en" ? "en" : "zh"
  const t = await getTranslations({ locale, namespace: "errors" })

  return {
    title: t("notFoundTitle"),
  }
}

export default function NotFound() {
  return <PageNotFound />
}
