import { BrandMark } from "@/components/brand-mark"
import type { Project } from "@/features/portfolio/types/projects"

export const PROJECTS: Project[] = [
  {
    id: "viliel",
    title: "Viliel",
    period: { start: "11.2026" },
    link: "https://example.com",
    skills: ["Next.js", "TypeScript", "Tailwind CSS"],
    description: "本站：个人主页与写作空间。",
    icon: <BrandMark />,
    isExpanded: true,
  },
]
