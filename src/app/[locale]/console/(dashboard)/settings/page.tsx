import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import {
  AdminPage,
  AdminPageHeader,
} from "@/features/admin/components/admin-page"
import { getAdminPageMetadata } from "@/features/admin/lib/metadata"
import { requireAdmin } from "@/features/admin/lib/session"
import { HomeSectionsForm } from "@/features/admin/settings/home-sections-form"
import { getSiteSettings } from "@/features/portfolio/data/queries"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  return getAdminPageMetadata((await params).locale, "settings")
}

export default async function AdminSettingsPage() {
  await requireAdmin()
  const t = await getTranslations("admin")
  const settings = await getSiteSettings()

  return (
    <AdminPage>
      <AdminPageHeader
        title={t("settings.title")}
        description={t("settings.description")}
      />
      <HomeSectionsForm initial={settings.homeSections} />
    </AdminPage>
  )
}
