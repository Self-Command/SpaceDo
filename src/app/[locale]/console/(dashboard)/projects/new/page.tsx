import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import { ProjectForm } from "@/features/admin/career/project-form"
import {
  AdminPage,
  AdminPageHeader,
} from "@/features/admin/components/admin-page"
import { EMPTY_ICON } from "@/features/admin/components/form/icon-picker"
import { getAdminPageMetadata } from "@/features/admin/lib/metadata"
import { requireAdmin } from "@/features/admin/lib/session"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  return getAdminPageMetadata((await params).locale, "newProject")
}

export default async function NewProjectPage() {
  await requireAdmin()
  const t = await getTranslations("admin")

  return (
    <AdminPage className="pb-0 md:pb-0">
      <AdminPageHeader title={t("projects.new")} />
      <ProjectForm id={null} initial={null} icon={EMPTY_ICON} />
    </AdminPage>
  )
}
