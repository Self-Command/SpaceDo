import type { Metadata } from "next"
import { getTranslations } from "next-intl/server"

import {
  AdminPage,
  AdminPageHeader,
} from "@/features/admin/components/admin-page"
import { getAdminPageMetadata } from "@/features/admin/lib/metadata"
import { requireAdmin } from "@/features/admin/lib/session"
import { ProfileForm } from "@/features/admin/profile/profile-form"
import { getProfileForAdmin } from "@/features/admin/profile/queries"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  return getAdminPageMetadata((await params).locale, "profile")
}

export default async function AdminProfilePage() {
  await requireAdmin()
  const t = await getTranslations("admin")
  const initial = await getProfileForAdmin()

  if (!initial) {
    return (
      <AdminPage>
        <AdminPageHeader
          title={t("setup.title")}
          description={t("setup.description")}
        />
      </AdminPage>
    )
  }

  return (
    <AdminPage className="pb-0 md:pb-0">
      <AdminPageHeader
        title={t("profile.title")}
        description={t("profile.description")}
      />
      <ProfileForm
        initial={initial.values}
        avatar={initial.avatar}
        ogImage={initial.ogImage}
      />
    </AdminPage>
  )
}
