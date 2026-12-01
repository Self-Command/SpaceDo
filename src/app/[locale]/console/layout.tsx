import type { Metadata } from "next"
import { isLocale } from "@/i18n/config"
import { getTranslations } from "next-intl/server"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const t = await getTranslations({
    locale: isLocale(locale) ? locale : "zh",
    namespace: "admin",
  })
  const title = t("meta.adminTitle")

  return {
    title: { template: `%s – ${title}`, default: title },
    robots: { index: false, follow: false },
  }
}

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return children
}
