import {
  AdminPage,
  AdminPageHeader,
} from "@/features/admin/components/admin-page"
import { getAdminPageMetadata } from "@/features/admin/lib/metadata"
import { requireAdmin } from "@/features/admin/lib/session"
import { SiteConfigForm } from "@/features/admin/site-config/site-config-form"
import {
  getSiteConfigValue,
  SITE_CONFIG_KEYS,
} from "@/features/site-config/values"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  return getAdminPageMetadata((await params).locale, "settings")
}

export default async function SiteConfigPage() {
  await requireAdmin()
  const entries = await Promise.all(
    Object.values(SITE_CONFIG_KEYS)
      .filter((key) => key !== SITE_CONFIG_KEYS.aiProvider)
      .map(async (key) => [key, await getSiteConfigValue(key)] as const)
  )

  return (
    <AdminPage className="max-w-6xl">
      <AdminPageHeader
        title="Site Control"
        description="全站外观与字体、导航、页脚、功能开关、数字、认可记录和集成配置。"
      />
      <SiteConfigForm initial={Object.fromEntries(entries)} />
    </AdminPage>
  )
}
