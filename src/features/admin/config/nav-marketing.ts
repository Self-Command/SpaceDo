import { SparklesIcon } from "lucide-react"

import { CONSOLE_BASE_PATH } from "../lib/paths"

export const ADMIN_MARKETING_ITEM = {
  href: `${CONSOLE_BASE_PATH}/marketing` as const,
  icon: SparklesIcon,
  label: "营销内容",
  description: "推荐语、时间线、赞助、Craft、Blocks 和 Components",
}
