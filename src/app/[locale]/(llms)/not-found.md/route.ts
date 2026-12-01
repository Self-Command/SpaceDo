import { routing } from "@/i18n/routing"
import { hasLocale } from "next-intl"

import { markdownResponse } from "@/lib/markdown-response"
import { getNotFoundMarkdown } from "@/features/llms/localized-content"

export const revalidate = false
export const dynamic = "force-static"

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ locale: string }> }
) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) {
    return new Response("Not found", { status: 404 })
  }

  return markdownResponse(getNotFoundMarkdown(locale), {
    status: 404,
    negotiated: true,
  })
}
