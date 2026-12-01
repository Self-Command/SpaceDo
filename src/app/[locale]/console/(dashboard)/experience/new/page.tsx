import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import { ExperienceForm } from "@/features/admin/career/experience-form"
import {
  AdminPage,
  AdminPageHeader,
} from "@/features/admin/components/admin-page"
import { getAdminPageMetadata } from "@/features/admin/lib/metadata"
import { requireAdmin } from "@/features/admin/lib/session"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  return getAdminPageMetadata((await params).locale, "newExperience")
}

export default async function NewExperiencePage() {
  await requireAdmin()
  const t = await getTranslations("admin")

  return (
    <AdminPage className="pb-0 md:pb-0">
      <AdminPageHeader
        title={t("experience.new")}
        description={t("experience.description")}
      />
      <ExperienceForm id={null} initial={null} />
    </AdminPage>
  )
}
