import "server-only"

import type { AppLocale } from "@/i18n/routing"

import { markdownResponse } from "@/lib/markdown-response"

type MarkdownResponseOptions = {
  negotiated?: boolean
  status?: number
}

export function createRootLlmsRoute(
  getContent: (locale: AppLocale) => string | Promise<string>,
  options: MarkdownResponseOptions = {}
) {
  return async function GET() {
    return markdownResponse(await getContent("zh"), options)
  }
}
