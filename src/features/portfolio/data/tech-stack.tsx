import {
  AtomIcon,
  BracesIcon,
  LayersIcon,
  PaletteIcon,
  PenToolIcon,
  TerminalIcon,
} from "lucide-react"

import type { TechStack } from "../types/tech-stack"

export const TECH_STACK: TechStack[] = [
  {
    key: "typescript",
    title: "TypeScript",
    href: "https://www.typescriptlang.org",
    icon: <BracesIcon />,
    categories: ["Language"],
  },
  {
    key: "react",
    title: "React",
    href: "https://react.dev",
    icon: <AtomIcon />,
    categories: ["Framework"],
  },
  {
    key: "nextjs",
    title: "Next.js",
    href: "https://nextjs.org",
    icon: <LayersIcon />,
    categories: ["Framework"],
  },
  {
    key: "tailwindcss",
    title: "Tailwind CSS",
    href: "https://tailwindcss.com",
    icon: <PaletteIcon />,
    categories: ["Styling"],
  },
  {
    key: "nodejs",
    title: "Node.js",
    href: "https://nodejs.org",
    icon: <TerminalIcon />,
    categories: ["Runtime"],
  },
  {
    key: "figma",
    title: "Figma",
    href: "https://www.figma.com",
    icon: <PenToolIcon />,
    categories: ["Design"],
  },
]
