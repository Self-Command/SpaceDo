import type { Metadata } from "next"
import { formatBytes } from "@/utils/format"
import { getTranslations } from "next-intl/server"

import {
  AdminPage,
  AdminPageHeader,
} from "@/features/admin/components/admin-page"
import { getAdminPageMetadata } from "@/features/admin/lib/metadata"
import { requireAdmin } from "@/features/admin/lib/session"
import { MediaLibrary } from "@/features/media/components/media-library"
import {
  listMedia,
  listMediaFolders,
  listMediaTags,
} from "@/features/media/data/media"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  return getAdminPageMetadata((await params).locale, "media")
}

export default async function AdminMediaPage() {
  await requireAdmin()
  const t = await getTranslations("admin")
  const [items, folders, tags] = await Promise.all([
    listMedia(),
    listMediaFolders(),
    listMediaTags(),
  ])
  const totalSize = items.reduce((sum, item) => sum + item.size, 0)

  return (
    <AdminPage>
      <AdminPageHeader
        title={t("media.title")}
        description={
          items.length > 0
            ? t("media.total", {
                count: items.length,
                size: formatBytes(totalSize),
              })
            : t("media.description")
        }
      />
      <MediaLibrary items={items} initialFolders={folders} initialTags={tags} />
    </AdminPage>
  )
}
