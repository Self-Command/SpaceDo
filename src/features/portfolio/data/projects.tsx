import { BrandMark } from "@/components/brand-mark"

import type { Project } from "../types/projects"

// Newest first. SpaceDo is the site itself and is always expanded.
export const PROJECTS: Project[] = [
  {
    id: "spacedo",
    title: "SpaceDo",
    period: { start: "Nov 30, 2026", end: "Nov 30, 2026" },
    link: "https://github.com/Self-Command/SpaceDo",
    skills: ["Next.js", "React", "Tailwind CSS", "TypeScript"],
    description:
      "个人站点，用于展示项目、写作与技术记录。基于 Next.js App Router 与 MDX 构建，提供逐页 Markdown 镜像与 llms.txt，便于 AI 代理读取；品牌层使用像素网格字标与动态签名。",
    icon: <BrandMark />,
    isExpanded: true,
  },
  {
    id: "ai-key-scanner",
    title: "AI Key Scanner",
    period: { start: "Nov 25, 2026", end: "Nov 30, 2026" },
    link: "https://github.com/Self-Command/ai-key-scanner",
    skills: ["Python", "FastAPI", "Next.js"],
    description:
      "面向安全审计的 AI API Key 扫描与校验平台。可接入 Gitee / GitLab 仓库，批量发现疑似密钥并调用各厂商接口验证有效性；FastAPI 负责扫描与校验流水线，Next.js 提供操作面板与结果视图。",
  },
  {
    id: "roamlog",
    title: "Roamlog",
    period: { start: "Nov 17, 2026", end: "Nov 27, 2026" },
    link: "https://github.com/Self-Command/roamlog",
    skills: ["Next.js", "NestJS", "Prisma", "Redis", "S3", "BullMQ"],
    description:
      "多人协作的旅行档案系统。Next.js 作为前端、NestJS 提供 API、Prisma 管理数据模型；Redis 承担缓存与限流，BullMQ 处理异步任务，S3 存储图片与附件，支持多人共同维护同一条行程。",
  },
  {
    id: "opencode-hermes-gateway",
    title: "OpenCode Hermes Gateway",
    period: { start: "Nov 9, 2026", end: "Nov 20, 2026" },
    link: "https://github.com/Self-Command/opencode-hermes-gateway",
    skills: ["Go", "Hermes", "IPv6"],
    description:
      "面向 OpenCode 的私有模型网关。统一代理免费模型请求并兼容 Hermes 工具调用协议；基于 Go 实现高并发转发，支持 IPv6 /64 出口轮换、受控重试与链路可观测性。",
  },
  {
    id: "chaoxing-workbench-mcp",
    title: "Chaoxing Workbench MCP",
    period: { start: "Oct 23, 2026", end: "Oct 24, 2026" },
    link: "https://github.com/Self-Command/chaoxing-workbench-mcp",
    skills: ["Python", "MCP"],
    description:
      "超星个人工作台的 MCP 服务。封装 187 个工具，直接对接后端 HTTP 接口，覆盖课程、作业与个人信息等能力；为 AI Agent 提供标准化的工具描述与调用入口。",
  },
  {
    id: "agora-weave",
    title: "Agora Weave",
    period: { start: "Oct 13, 2026", end: "Oct 17, 2026" },
    link: "https://github.com/Self-Command/agora-weave",
    skills: ["TypeScript", "Expo", "Supabase"],
    description:
      "模块化的社区与插件平台。Expo 构建跨端客户端，自托管 Supabase 提供数据与鉴权，插件机制让社区能力按需扩展；云端校验流程保证发布链路的一致性。",
  },
  {
    id: "live-event-wall",
    title: "Live Event Wall",
    period: { start: "Aug 11, 2026", end: "Aug 11, 2026" },
    link: "https://github.com/Self-Command/live-event-wall",
    skills: ["JavaScript", "Realtime"],
    description:
      "面向线下活动的实时签名墙。参与者提交签名后经实时通道即时上屏，支持大屏展示与并发写入；前端负责签名采集与渲染，服务端维护房间状态与广播。",
  },
]
