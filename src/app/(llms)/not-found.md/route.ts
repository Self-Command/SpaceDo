import { getNotFoundMarkdown } from "@/features/llms/localized-content"
import { createRootLlmsRoute } from "@/features/llms/root-route"

export const revalidate = false
export const dynamic = "force-static"

export const GET = createRootLlmsRoute(getNotFoundMarkdown, {
  status: 404,
  negotiated: true,
})
