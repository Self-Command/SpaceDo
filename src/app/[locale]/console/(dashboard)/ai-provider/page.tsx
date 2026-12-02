import {
  AdminPage,
  AdminPageHeader,
} from "@/features/admin/components/admin-page"
import { getAdminPageMetadata } from "@/features/admin/lib/metadata"
import { requireAdmin } from "@/features/admin/lib/session"
import { AIProviderForm } from "@/features/admin/site-config/ai-provider-form"
import { getPublicAIProviderSettings } from "@/features/site-config/ai-provider"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  return getAdminPageMetadata((await params).locale, "settings")
}

export default async function AIProviderPage() {
  await requireAdmin()
  const settings = await getPublicAIProviderSettings()

  return (
    <AdminPage>
      <AdminPageHeader
        title="AI Provider"
        description="配置服务端 AI 接口、Key 和默认模型。"
      />
      <AIProviderForm initial={settings} />
    </AdminPage>
  )
}
