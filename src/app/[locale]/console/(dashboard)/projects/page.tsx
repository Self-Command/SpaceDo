import type { Metadata } from "next"

import { ProjectList } from "@/features/admin/career/project-list"
import { listProjectsForAdmin } from "@/features/admin/career/queries"
import { AdminPage } from "@/features/admin/components/admin-page"
import { getAdminPageMetadata } from "@/features/admin/lib/metadata"
import { requireAdmin } from "@/features/admin/lib/session"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  return getAdminPageMetadata((await params).locale, "projects")
}

export default async function AdminProjectsPage() {
  await requireAdmin()
  const items = await listProjectsForAdmin()

  return (
    <AdminPage>
      <ProjectList items={items} />
    </AdminPage>
  )
}
