import { BriefcaseBusinessIcon } from "lucide-react"

import type { Experience } from "@/features/portfolio/types/experiences"

export const EXPERIENCES: Experience[] = [
  {
    id: "independent",
    companyName: "Independent",
    companyIcon: <BriefcaseBusinessIcon />,
    companyWebsite: "https://www.spacedo.org",
    location: "四川",
    locationType: "Remote",
    isCurrentEmployer: true,
    positions: [
      {
        id: "indie-developer",
        title: "独立开发者",
        employmentPeriod: { start: "2024" },
        employmentType: "Self-employed",
        description:
          "使用各类 Agent 工具独立开发产品，把想法做成能运行的东西。",
        skills: ["TypeScript", "React", "Next.js", "Tailwind CSS"],
        isExpanded: true,
      },
    ],
  },
]
