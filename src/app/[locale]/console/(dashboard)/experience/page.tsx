import type { Metadata } from "next"

import { ExperienceList } from "@/features/admin/career/experience-list"
import { listExperiencesForAdmin } from "@/features/admin/career/queries"
import { AdminPage } from "@/features/admin/components/admin-page"
import { getAdminPageMetadata } from "@/features/admin/lib/metadata"
import { requireAdmin } from "@/features/admin/lib/session"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  return getAdminPageMetadata((await params).locale, "experience")
}

export default async function AdminExperiencePage() {
  await requireAdmin()
  const items = await listExperiencesForAdmin()

  return (
    <AdminPage>
      <ExperienceList items={items} />
    </AdminPage>
  )
}
