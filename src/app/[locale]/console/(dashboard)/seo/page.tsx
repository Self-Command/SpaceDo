import { redirect } from "next/navigation"

import { requireAdmin } from "@/features/admin/lib/session"

export default async function AdminSeoRedirect() {
  await requireAdmin()
  redirect("/console/page-text")
}
