import { AdminPage } from "@/features/admin/components/admin-page"
import { getAdminPageMetadata } from "@/features/admin/lib/metadata"
import { requireAdmin } from "@/features/admin/lib/session"
import { MarketingManager } from "@/features/admin/marketing/marketing-manager"
import { getMarketingForAdmin } from "@/features/admin/marketing/queries"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  return getAdminPageMetadata((await params).locale, "settings")
}

export default async function MarketingPage() {
  await requireAdmin()
  const data = await getMarketingForAdmin()

  return (
    <AdminPage>
      <MarketingManager {...data} />
    </AdminPage>
  )
}
