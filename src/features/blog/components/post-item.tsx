"use client"

import type { Route } from "next"
import type { ImageProps } from "next/image"
import Image from "next/image"
import { Link } from "@/i18n/navigation"
import { formatDate, toFormatLocale } from "@/utils/format"
import { useLocale, useTranslations } from "next-intl"

import { imageFitStyle } from "@/config/image-fit"
import type { Doc } from "@/features/doc/types/document"

type HeadingTypes = "h2" | "h3" | "h4"

export function PostItem({
  post,
  headingAs,
  imageLoading = "lazy",
}: {
  post: Doc
  headingAs?: HeadingTypes
  imageLoading?: ImageProps["loading"]
}) {
  const t = useTranslations("blog")
  const locale = toFormatLocale(useLocale())
  const Heading = headingAs ?? "h2"

  return (
    <div
      className="group/post relative flex h-full flex-col gap-2 p-2 transition-[background-color] ease-out hover:bg-accent-muted"
      data-cover-interactive
    >
      {post.metadata.image && (
        <div className="relative aspect-1200/630 w-full overflow-hidden rounded-(--image-radius) bg-muted select-none [--image-radius:0]">
          <Image
            className="cover-media size-full rounded-[inherit]"
            style={imageFitStyle("blogCard")}
            src={post.metadata.image}
            alt={post.metadata.title}
            width={1200}
            height={630}
            quality={100}
            loading={imageLoading}
            unoptimized
          />
          <div className="pointer-events-none absolute inset-0 rounded-(--image-radius) inset-ring-1 inset-ring-black/15 dark:inset-ring-white/15" />
        </div>
      )}

      <div className="flex flex-col gap-1 p-2">
        <Heading className="text-lg/snug font-medium text-balance">
          <Link href={`/blog/${post.slug}` as Route}>
            <span className="absolute inset-0" aria-hidden />
            {post.metadata.title}
          </Link>

          {(post.metadata.new || post.metadata.updated) && (
            <span className="pointer-events-none ml-2 inline-block size-1.5 -translate-y-px rounded-full bg-info">
              <span className="sr-only">
                {post.metadata.new
                  ? ` (${t("post.new")})`
                  : ` (${t("post.updated")})`}
              </span>
            </span>
          )}
        </Heading>

        <dl>
          <dt className="sr-only">{t("post.publishedOn")}</dt>
          <dd className="text-sm text-muted-foreground">
            <time dateTime={new Date(post.metadata.createdAt).toISOString()}>
              {formatDate(new Date(post.metadata.createdAt), locale)}
            </time>
          </dd>
        </dl>
      </div>
    </div>
  )
}
