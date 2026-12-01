import type { Route } from "next"
import Link from "next/link"
import { getPathname } from "@/i18n/navigation"

import type { Block } from "@/features/blocks/data/blocks"

import { BLOCK_MOCKUPS } from "./mockups"
import { MockupFrame } from "./mockups/mockup-frame"

type HeadingTypes = "h2" | "h3" | "h4"

export function BlockItem({
  block,
  headingAs,
  locale,
  title = block.title,
  description = block.description,
}: {
  block: Block
  headingAs?: HeadingTypes
  locale: "zh" | "en"
  title?: string
  description?: string
}) {
  const Heading = headingAs ?? "h2"
  const Mockup = BLOCK_MOCKUPS[block.name]
  const category = block.categories?.[0]
  const href = getPathname({
    locale,
    href: `/blocks/${category}/${block.name}`,
  })

  return (
    <div className="group/block relative flex h-full flex-col gap-2 p-2 transition-[background-color] ease-out hover:bg-accent-muted">
      {Mockup && (
        <div className="relative select-none [--image-radius:0]">
          <MockupFrame className="rounded-(--image-radius)">
            <Mockup />
          </MockupFrame>
          <div className="pointer-events-none absolute inset-0 rounded-(--image-radius) inset-ring-1 inset-ring-black/15 dark:inset-ring-white/15" />
        </div>
      )}

      <div className="flex flex-col gap-1 p-2">
        <Heading className="text-lg/snug font-medium text-balance">
          <Link href={href as Route}>
            <span className="absolute inset-0" aria-hidden />
            {title}
          </Link>
        </Heading>

        {description && (
          <p className="text-sm text-muted-foreground">{description}</p>
        )}
      </div>
    </div>
  )
}
