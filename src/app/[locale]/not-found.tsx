import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import { NotFound as PageNotFound } from "@/components/not-found"
import { getPageSeo } from "@/features/page-text/data/queries"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale: requestedLocale } = await params
  const locale = requestedLocale === "en" ? "en" : "zh"
  const t = await getTranslations({ locale, namespace: "errors" })
  const seo = await getPageSeo("notFound", locale).catch(() => null)

  return {
    title: seo?.title || t("notFoundTitle"),
    description: seo?.description || undefined,
  }
}

export default function NotFound() {
  return <PageNotFound />
}
