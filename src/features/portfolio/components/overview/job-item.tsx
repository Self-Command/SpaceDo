import { addQueryParams } from "@/utils/url"
import { BriefcaseBusinessIcon, CodeXmlIcon, LightbulbIcon } from "lucide-react"
import { getTranslations } from "next-intl/server"

import { UTM_PARAMS } from "@/config/site"
import type { User } from "@/features/portfolio/types/user"

import {
  IntroItem,
  IntroItemContent,
  IntroItemIcon,
  IntroItemLink,
} from "./intro-item"

type JobItemProps = {
  title: string
  company: string
  website: string
  icon?: User["jobs"][number]["icon"]
  experienceId?: string
}

export async function JobItem({
  title,
  company,
  website,
  icon,
  experienceId,
}: JobItemProps) {
  const t = await getTranslations("portfolio")

  return (
    <IntroItem className="sm:col-span-2">
      <IntroItemIcon>{getJobIcon(icon)}</IntroItemIcon>

      <IntroItemContent>
        {title} <span aria-label={t("labels.at")}>@</span>
        <IntroItemLink
          className="ml-0.5 font-medium"
          {...(experienceId
            ? {
                href: `#experience-${experienceId}`,
                target: "_self",
                rel: "",
              }
            : {
                href: addQueryParams(website, UTM_PARAMS),
              })}
        >
          {company}
        </IntroItemLink>
      </IntroItemContent>
    </IntroItem>
  )
}

function getJobIcon(icon: JobItemProps["icon"]) {
  switch (icon) {
    case "developer":
      return <CodeXmlIcon />
    case "founder":
      return <LightbulbIcon />
    default:
      return <BriefcaseBusinessIcon />
  }
}
