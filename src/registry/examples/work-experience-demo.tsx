import { CodeXmlIcon, LightbulbIcon } from "lucide-react"

import type { ExperienceItemType } from "@/registry/components/work-experience"
import { WorkExperience } from "@/registry/components/work-experience"

export default function WorkExperienceDemo() {
  return <WorkExperience className="w-full" experiences={WORK_EXPERIENCE} />
}

const WORK_EXPERIENCE: ExperienceItemType[] = [
  {
    id: "globex-digital",
    companyName: "Globex Digital",
    companyLogo: "/brand/placeholder.png",
    companyWebsite: "https://dev.spacedo.org",
    positions: [
      {
        id: "2",
        title: "Frontend Engineer",
        employmentPeriod: {
          start: "03.2024",
        },
        employmentType: "Part-time",
        icon: <CodeXmlIcon />,
        description: `- Built the marketing site and blog with Next.js.
- Shipped a checkout flow and reduced drop-off at the last step.
- Wrote the shared UI components used by three products.
- Documented the design tokens and kept the style guide in sync.`,
        skills: [
          "Next.js",
          "TypeScript",
          "Tailwind CSS",
          "Node.js",
          "Docker",
          "Google Cloud",
          "Research",
          "Project Management",
        ],
        isExpanded: true,
      },
      {
        id: "1",
        title: "Founder",
        employmentPeriod: {
          start: "03.2024",
        },
        employmentType: "Part-time",
        icon: <LightbulbIcon />,
        skills: ["Business Ownership", "Business Law", "Business Tax"],
      },
    ],
    isCurrentEmployer: true,
  },
]
