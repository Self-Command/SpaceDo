import type { Metadata } from "next"

import { AdminPage } from "@/features/admin/components/admin-page"
import { getAdminPageMetadata } from "@/features/admin/lib/metadata"
import { requireAdmin } from "@/features/admin/lib/session"
import type { SocialLinkInput } from "@/features/admin/social-links/schema"
import { SocialLinksManager } from "@/features/admin/social-links/social-links-manager"
import { getSocialLinks } from "@/features/portfolio/data/queries"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  return getAdminPageMetadata((await params).locale, "socialLinks")
}

export default async function AdminSocialLinksPage() {
  await requireAdmin()
  const links = await getSocialLinks()

  return (
    <AdminPage>
      <SocialLinksManager
        links={links.map((link) => ({
          ...link,
          platform: link.platform as SocialLinkInput["platform"],
        }))}
      />
    </AdminPage>
  )
}
