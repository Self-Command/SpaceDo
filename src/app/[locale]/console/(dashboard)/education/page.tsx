import type { Metadata } from "next"

import { EducationManager } from "@/features/admin/career/education-manager"
import { listEducationForAdmin } from "@/features/admin/career/queries"
import { AdminPage } from "@/features/admin/components/admin-page"
import { getAdminPageMetadata } from "@/features/admin/lib/metadata"
import { requireAdmin } from "@/features/admin/lib/session"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  return getAdminPageMetadata((await params).locale, "education")
}

export default async function AdminEducationPage() {
  await requireAdmin()
  const items = await listEducationForAdmin()

  return (
    <AdminPage>
      <EducationManager items={items} />
    </AdminPage>
  )
}
