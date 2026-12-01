"use server"

import { getTranslations } from "next-intl/server"

import { Prose } from "@/components/ui/typography"
import { Markdown } from "@/components/markdown"
import { compileMarkdown } from "@/components/mdx"

import { requireAdmin } from "../../lib/session"

export type MarkdownRenderer = "post" | "description"

export async function renderPreviewAction(
  markdown: string,
  renderer: MarkdownRenderer
) {
  await requireAdmin()

  if (!markdown.trim()) return null

  try {
    if (renderer === "description") {
      return (
        <div className="typeset typeset-description [&_li]:ps-0.5 [&_ul]:ps-3.5">
          <Markdown>{markdown}</Markdown>
        </div>
      )
    }

    return <Prose>{await compileMarkdown(markdown)}</Prose>
  } catch {
    const t = await getTranslations("admin")
    return (
      <p className="font-mono text-sm text-destructive">
        {t("editor.previewFailed")}
      </p>
    )
  }
}
