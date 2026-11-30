import { BrandMark } from "@/components/brand-mark"
import type { Project } from "@/features/portfolio/types/projects"

export const PROJECTS: Project[] = [
  {
    id: "spacedo",
    title: "SpaceDo",
    period: { start: "11.2026" },
    link: "https://www.spacedo.org",
    skills: ["Next.js", "TypeScript", "Tailwind CSS"],
    description: "本站：个人主页与写作空间。",
    icon: <BrandMark />,
    isExpanded: true,
  },
]
