import type { Metadata } from "next"

import { PostList } from "@/features/admin/blog/post-list"
import { listPostsForAdmin } from "@/features/admin/blog/queries"
import { AdminPage } from "@/features/admin/components/admin-page"
import { getAdminPageMetadata } from "@/features/admin/lib/metadata"
import { requireAdmin } from "@/features/admin/lib/session"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  return getAdminPageMetadata((await params).locale, "blog")
}

export default async function AdminBlogPage() {
  await requireAdmin()
  const posts = await listPostsForAdmin()

  return (
    <AdminPage>
      <PostList posts={posts} />
    </AdminPage>
  )
}
