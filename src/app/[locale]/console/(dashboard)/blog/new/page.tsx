import type { Metadata } from "next"

import { PostEditor } from "@/features/admin/blog/post-editor"
import { AdminPage } from "@/features/admin/components/admin-page"
import { getAdminPageMetadata } from "@/features/admin/lib/metadata"
import { requireAdmin } from "@/features/admin/lib/session"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  return getAdminPageMetadata((await params).locale, "newPost")
}

export default async function NewPostPage() {
  await requireAdmin()

  return (
    <AdminPage className="max-w-7xl">
      <PostEditor id={null} initial={null} />
    </AdminPage>
  )
}
