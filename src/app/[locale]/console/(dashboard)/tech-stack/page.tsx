import type { Metadata } from "next"

import { listTechStackForAdmin } from "@/features/admin/career/queries"
import { TechStackManager } from "@/features/admin/career/tech-stack-manager"
import { AdminPage } from "@/features/admin/components/admin-page"
import { getAdminPageMetadata } from "@/features/admin/lib/metadata"
import { requireAdmin } from "@/features/admin/lib/session"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  return getAdminPageMetadata((await params).locale, "techStack")
}

export default async function AdminTechStackPage() {
  await requireAdmin()
  const categories = await listTechStackForAdmin()

  return (
    <AdminPage>
      <TechStackManager categories={categories} />
    </AdminPage>
  )
}
