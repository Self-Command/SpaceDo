import { CodeXmlIcon, LightbulbIcon } from "lucide-react"

import type { ExperienceItemType } from "@/registry/components/work-experience"
import { WorkExperience } from "@/registry/components/work-experience"

export function Experience01() {
  return (
    <div className="max-w-screen overflow-x-clip">
      <div className="container mx-auto px-4">
        <div className="border-x border-line py-8">
          <h2 className="screen-line-top screen-line-bottom ml-4 font-heading text-3xl font-medium tracking-tight">
            Experience
          </h2>

          <WorkExperience
            className="bg-transparent *:screen-line-bottom"
            experiences={EXPERIENCE}
          />
        </div>
      </div>
    </div>
  )
}

const EXPERIENCE: ExperienceItemType[] = [
  {
    id: "acme-studio",
    companyName: "Acme Studio",
    companyLogo: "/brand/placeholder.png",
    companyWebsite: "https://www.spacedo.org",
    positions: [
      {
        id: "1",
        title: "Senior Frontend Engineer",
        employmentPeriod: {
          start: "01.2026",
        },
        employmentType: "Full-time",
        icon: <CodeXmlIcon />,
        description:
          "- Build and maintain the shared component library.\n- Design and ship new blocks, from Figma to production-ready React.",
        skills: ["TypeScript", "React", "Next.js", "Tailwind CSS", "Figma"],
        isExpanded: true,
      },
    ],
    isCurrentEmployer: true,
  },
  {
    id: "globex-digital",
    companyName: "Globex Digital",
    companyLogo: "/brand/placeholder.png",
    companyWebsite: "https://www.spacedo.org",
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
