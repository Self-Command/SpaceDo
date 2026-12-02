import { BotIcon, SlidersHorizontalIcon } from "lucide-react"

export const ADMIN_AI_PROVIDER_ITEM = {
  href: "/console/ai-provider",
  icon: BotIcon,
  label: "AI Provider",
  description: "服务端 AI 接口、Key 与默认模型",
} as const

export const ADMIN_SITE_CONFIG_ITEM = {
  href: "/console/site-config",
  icon: SlidersHorizontalIcon,
  label: "Site Control",
  description: "导航、页脚、功能开关、数字、认可记录与集成",
} as const
