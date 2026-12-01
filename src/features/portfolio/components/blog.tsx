import { Link } from "@/i18n/navigation"
import { ArrowRightIcon } from "lucide-react"
import { getTranslations } from "next-intl/server"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { PostItem } from "@/features/blog/components/post-item"
import type { Doc } from "@/features/doc/types/document"
import {
  Panel,
  PanelHeader,
  PanelTitle,
  PanelTitleSup,
} from "@/features/portfolio/components/panel"
import { PanelTitleCopy } from "@/features/portfolio/components/panel-title-copy"

const ID = "blog"

export async function Blog({ posts }: { posts: Doc[] }) {
  const t = await getTranslations("home")
  const nav = await getTranslations("nav")

  return (
    <Panel id={ID}>
      <PanelHeader>
        <PanelTitle>
          <a href={`#${ID}`}>{nav("blog")}</a>
          <PanelTitleSup>({posts.length})</PanelTitleSup>
          <PanelTitleCopy id={ID} />
        </PanelTitle>
      </PanelHeader>

      <div className="relative -mx-px py-4">
        <div className="pointer-events-none absolute inset-0 -z-1 grid grid-cols-1 gap-4 max-sm:hidden sm:grid-cols-2">
          <div className="border-r border-line"></div>
          <div className="border-l border-line"></div>
        </div>

        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {posts.slice(0, 4).map((post) => (
            <li
              key={post.slug}
              className={cn(
                "max-sm:screen-line-top max-sm:screen-line-bottom",
                "sm:nth-[2n+1]:screen-line-top sm:nth-[2n+1]:screen-line-bottom"
              )}
            >
              <PostItem post={post} headingAs="h3" imageLoading="lazy" />
            </li>
          ))}
        </ul>
      </div>

      <div className="screen-line-top flex justify-center py-4">
        <Button
          className="gap-2 pr-2.5 pl-3"
          variant="eink"
          size="sm"
          nativeButton={false}
          render={<Link href="/blog" />}
        >
          {t("blog.allPosts")}
          <ArrowRightIcon />
        </Button>
      </div>
    </Panel>
  )
}
