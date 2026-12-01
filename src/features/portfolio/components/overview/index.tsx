import { FileTextIcon, MapPinIcon } from "lucide-react"
import { getLocale, getTranslations } from "next-intl/server"

import type { User } from "@/features/portfolio/types/user"

import { Panel, PanelContent } from "../panel"
import { CurrentLocalTimeItem } from "./current-local-time-item"
import { EmailItem } from "./email-item"
import {
  IntroItem,
  IntroItemContent,
  IntroItemIcon,
  IntroItemLink,
} from "./intro-item"
import { JobItem } from "./job-item"
import { PhoneItem } from "./phone-item"

export async function Overview({ profile }: { profile: User }) {
  const t = await getTranslations("home")
  const portfolio = await getTranslations("portfolio")
  const resume = await getTranslations("resume")
  const a11y = await getTranslations("a11y")
  const locale = await getLocale()
  const address = profile.address

  return (
    <Panel>
      <h2 className="sr-only">{t("overview")}</h2>

      <PanelContent className="grid gap-x-4 gap-y-2.5 sm:grid-cols-2">
        {profile.jobs.map((job, index) => {
          return (
            <JobItem
              key={index}
              title={
                !job.experienceId && index === 0
                  ? portfolio("experience.independent.positionTitle")
                  : job.title
              }
              company={job.company}
              website={job.website}
              icon={job.icon}
              experienceId={job.experienceId}
            />
          )
        })}

        <IntroItem>
          <IntroItemIcon>
            <MapPinIcon />
          </IntroItemIcon>
          <IntroItemContent>
            <IntroItemLink
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`}
              aria-label={a11y("location", { location: address })}
            >
              {address}
            </IntroItemLink>
          </IntroItemContent>
        </IntroItem>

        <CurrentLocalTimeItem
          timeZone={profile.timeZone}
          locale={locale}
          labels={{
            same: portfolio.raw("time.same"),
            aheadHours: portfolio.raw("time.aheadHours"),
            behindHours: portfolio.raw("time.behindHours"),
          }}
        />

        <EmailItem emailB64={profile.emailB64} />

        {profile.phoneNumberB64 && (
          <PhoneItem phoneNumberB64={profile.phoneNumberB64} />
        )}

        <IntroItem>
          <IntroItemIcon>
            <FileTextIcon />
          </IntroItemIcon>
          <IntroItemContent>
            <IntroItemLink href="/resume" target="_self" rel="">
              {resume("open")}
            </IntroItemLink>
          </IntroItemContent>
        </IntroItem>
        {/* <IntroItem>
          <IntroItemIcon>
            <LinkIcon />
          </IntroItemIcon>
          <IntroItemContent>
            <IntroItemLink
              href={USER.website}
              aria-label={`Personal website: ${urlToName(USER.website)}`}
            >
              {urlToName(USER.website)}
            </IntroItemLink>
          </IntroItemContent>
        </IntroItem> */}

        {/* <IntroItem>
          <IntroItemIcon>{getGenderIcon(USER.gender)}</IntroItemIcon>
          <IntroItemContent aria-label={`Pronouns: ${USER.pronouns}`}>
            {USER.pronouns}
          </IntroItemContent>
        </IntroItem> */}
      </PanelContent>

      <div className="pointer-events-none absolute inset-y-0 left-1/2 -z-1 w-px -translate-x-2.25 border-r border-dashed border-line max-sm:hidden" />
    </Panel>
  )
}

// function getGenderIcon(gender: User["gender"]) {
//   switch (gender) {
//     case "male":
//       return <MarsIcon />
//     case "female":
//       return <VenusIcon />
//     case "non-binary":
//       return <NonBinaryIcon />
//   }
// }
