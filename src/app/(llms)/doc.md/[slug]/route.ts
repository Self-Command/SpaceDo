import { notFound } from "next/navigation"

import { markdownResponse } from "@/lib/markdown-response"
import {
  getPublicBlogPost,
  getPublicBlogPosts,
} from "@/features/content/public-content"
import { getAllDocs } from "@/features/doc/data/documents"
import { getLLMText } from "@/features/doc/lib/get-llm-text"

export const revalidate = 300
export const dynamic = "force-dynamic"
export const dynamicParams = true

export async function generateStaticParams() {
  const docs = await getPublicBlogPosts("zh").catch(() => [])

  return docs.map((doc) => ({
    slug: doc.slug,
  }))
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params

  const post =
    (await getPublicBlogPost("zh", slug)) ??
    getAllDocs("zh").find((doc) => doc.slug === slug)

  if (!post) {
    notFound()
  }

  return markdownResponse(await getLLMText(post), { negotiated: true })
}
