import type { Route } from "next"
import { getLocale } from "next-intl/server"

import { getPublicComponentDocs } from "@/features/content/registry-content"
import { DocGrid, DocLeftCol } from "@/features/doc/components/doc-layout"
import { DocPageRoot } from "@/features/doc/components/doc-page-root"

import { Sidebar, SidebarContent } from "./sidebar"

export default async function ComponentDocsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const locale = await getLocale()
  const componentDocs = (await getPublicComponentDocs(locale))
    .slice()
    .sort((a, b) =>
      a.metadata.title.localeCompare(b.metadata.title, "en", {
        sensitivity: "base",
      })
    )

  return (
    <DocPageRoot>
      <DocGrid>
        <DocLeftCol className="-translate-x-1 pb-3.75">
          <Sidebar>
            <SidebarContent
              items={componentDocs.map((doc) => ({
                title: doc.metadata.title,
                href: `/components/${doc.slug}` as Route,
                isNew: doc.metadata.new,
              }))}
            />
          </Sidebar>
        </DocLeftCol>

        {children}
      </DocGrid>
    </DocPageRoot>
  )
}
