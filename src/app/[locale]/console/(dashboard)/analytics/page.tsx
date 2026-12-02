import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import {
  AdminPage,
  AdminPageHeader,
} from "@/features/admin/components/admin-page"
import { AnalyticsSettingsForm } from "@/features/admin/content-settings/analytics-form"
import { getAdminPageMetadata } from "@/features/admin/lib/metadata"
import { requireAdmin } from "@/features/admin/lib/session"
import { getContentConfig } from "@/features/portfolio/data/queries"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  return getAdminPageMetadata((await params).locale, "analytics")
}

export default async function AdminAnalyticsPage() {
  await requireAdmin()
  const t = await getTranslations("admin")
  const { analytics } = await getContentConfig()
  const initial = {
    ...analytics,
    openpanelClientSecret: "",
    wakatimeApiKey: "",
  }

  return (
    <AdminPage>
      <AdminPageHeader
        title={t("analyticsSettings.title")}
        description={t("analyticsSettings.description")}
      />
      <AnalyticsSettingsForm initial={initial} />
    </AdminPage>
  )
}
