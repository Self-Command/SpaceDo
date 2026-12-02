import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import {
  AdminPage,
  AdminPageHeader,
} from "@/features/admin/components/admin-page"
import { ResumeSettingsForm } from "@/features/admin/content-settings/resume-form"
import { getAdminPageMetadata } from "@/features/admin/lib/metadata"
import { requireAdmin } from "@/features/admin/lib/session"
import { getContentConfig } from "@/features/portfolio/data/queries"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  return getAdminPageMetadata((await params).locale, "resume")
}

export default async function AdminResumePage() {
  await requireAdmin()
  const t = await getTranslations("admin")
  const { resume } = await getContentConfig()

  return (
    <AdminPage>
      <AdminPageHeader
        title={t("resumeSettings.title")}
        description={t("resumeSettings.description")}
      />
      <ResumeSettingsForm initial={resume} />
    </AdminPage>
  )
}
