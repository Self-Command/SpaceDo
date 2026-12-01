import { getLlmsIndex } from "@/features/llms/localized-content"
import { createRootLlmsRoute } from "@/features/llms/root-route"

export const revalidate = 300
export const dynamic = "force-dynamic"

export const GET = createRootLlmsRoute(getLlmsIndex, { negotiated: true })
