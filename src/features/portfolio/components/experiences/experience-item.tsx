import Image from "next/image"
import { addQueryParams } from "@/utils/url"
import { getTranslations } from "next-intl/server"

import { imageFitStyle } from "@/config/image-fit"
import { UTM_PARAMS } from "@/config/site"

import type { Experience } from "../../types/experiences"
import { ExperiencePositionItem } from "./experience-position-item"

export async function ExperienceItem({
  experience,
}: {
  experience: Experience
}) {
  const t = await getTranslations("portfolio")
  const a11y = await getTranslations("a11y")
  const location =
    experience.id === "independent"
      ? t("experience.independent.location")
      : experience.location
  const locationType =
    experience.id === "independent"
      ? t("experience.independent.locationType")
      : experience.locationType

  return (
    <div
      id={`experience-${experience.id}`}
      className="group/experience screen-line-bottom scroll-mt-14 space-y-4 py-4"
      data-cover-interactive
    >
      <div className="flex items-start gap-3 sm:items-center">
        <div className="flex size-6 shrink-0 items-center justify-center select-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:text-muted-foreground [&_svg:not([class*='size-'])]:size-5">
          {experience.companyLogo ? (
            <Image
              src={experience.companyLogo}
              alt={a11y("companyLogo", {
                company: experience.companyName,
              })}
              width={24}
              height={24}
              quality={100}
              className="cover-media rounded-full"
              style={imageFitStyle("logo", "contain")}
              unoptimized
              aria-hidden
            />
          ) : (
            (experience.companyIcon ?? (
              <span className="flex size-2 rounded-full bg-zinc-300 dark:bg-zinc-600" />
            ))
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-x-3 gap-y-1 pr-1 sm:flex-row sm:items-baseline sm:justify-between">
          <h3 className="text-xl/6 font-medium">
            {experience.companyWebsite ? (
              <a
                className="link"
                href={addQueryParams(experience.companyWebsite, UTM_PARAMS)}
                target="_blank"
                rel="noopener"
              >
                {experience.companyName}
              </a>
            ) : (
              experience.companyName
            )}
          </h3>

          {experience.location && experience.locationType && (
            <dl className="flex min-w-0 items-center gap-1.5 text-sm whitespace-nowrap text-muted-foreground">
              <dt className="sr-only">{t("labels.location")}</dt>
              <dd className="truncate">{location}</dd>

              <dt className="sr-only">{t("labels.locationType")}</dt>
              <dd>({locationType})</dd>

              {experience.isCurrentEmployer && (
                <>
                  <dt className="sr-only">{t("labels.employmentStatus")}</dt>
                  <dd>
                    <span className="sr-only">{t("labels.current")}</span>
                    <span className="relative flex size-2.5 translate-px items-center justify-center">
                      <span className="absolute inline-flex size-2.5 animate-ping rounded-full bg-info opacity-50" />
                      <span className="relative inline-flex size-1.5 rounded-full bg-info" />
                    </span>
                  </dd>
                </>
              )}
            </dl>
          )}
        </div>
      </div>

      <div className="relative space-y-4 before:absolute before:left-3 before:h-full before:w-px before:bg-border">
        {experience.positions.map((position) => (
          <ExperiencePositionItem key={position.id} position={position} />
        ))}
      </div>
    </div>
  )
}
