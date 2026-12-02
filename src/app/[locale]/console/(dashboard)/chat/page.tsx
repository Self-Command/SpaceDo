import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import {
  AdminPage,
  AdminPageHeader,
} from "@/features/admin/components/admin-page"
import { ChatSettingsForm } from "@/features/admin/content-settings/chat-form"
import { getAdminPageMetadata } from "@/features/admin/lib/metadata"
import { requireAdmin } from "@/features/admin/lib/session"
import { getContentConfig } from "@/features/portfolio/data/queries"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  return getAdminPageMetadata((await params).locale, "chat")
}

export default async function AdminChatPage() {
  await requireAdmin()
  const t = await getTranslations("admin")
  const { chat } = await getContentConfig()
  const initial = { ...chat, apiKey: "" }

  return (
    <AdminPage>
      <AdminPageHeader
        title={t("chatSettings.title")}
        description={t("chatSettings.description")}
      />
      <ChatSettingsForm initial={initial} hasApiKey={Boolean(chat.apiKey)} />
    </AdminPage>
  )
}
