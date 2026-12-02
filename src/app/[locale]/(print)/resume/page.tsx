import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getCustomPageMetadata } from "@/i18n/metadata"
import { Link } from "@/i18n/navigation"
import { routing } from "@/i18n/routing"
import { formatDate, toFormatLocale } from "@/utils/format"
import { decodeEmail } from "@/utils/string"
import { ArrowLeftIcon, ArrowUpRightIcon, MailIcon } from "lucide-react"
import { hasLocale } from "next-intl"
import { getTranslations } from "next-intl/server"

import { BrandMark } from "@/components/brand-mark"
import { getPublicContentSnapshot } from "@/features/content/public-content"
import { getContentConfig } from "@/features/portfolio/data/queries"
import { ResumePrintButton } from "@/features/resume/components/resume-print-button"

export const dynamic = "force-dynamic"

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  const t = await getTranslations({ locale, namespace: "resume" })

  return getCustomPageMetadata(locale, "/resume", {
    title: t("title"),
    description: t("description"),
  })
}

function formatPeriod(
  start: string,
  end: string | undefined,
  locale: "zh" | "en",
  present: string
) {
  const format = (value: string) =>
    formatDate(new Date(value), toFormatLocale(locale), {
      year: "numeric",
      month: "short",
    })

  const endLabel = end ? format(end) : present
  return `${format(start)} — ${endLabel}`
}

export default async function ResumePage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale: requestedLocale } = await params
  if (!hasLocale(routing.locales, requestedLocale)) notFound()

  const locale = requestedLocale
  const t = await getTranslations({ locale, namespace: "resume" })
  const portfolio = await getTranslations({ locale, namespace: "portfolio" })
  const { profile, socialLinks, experiences, education, projects } =
    await getPublicContentSnapshot(locale)
  const { resume } = await getContentConfig()

  if (!resume.enabled) notFound()

  const email = decodeEmail(profile.emailB64)
  const derivedSkills = [
    ...new Set(
      projects
        .flatMap((project) => project.skills)
        .concat(
          experiences.flatMap((experience) =>
            experience.positions.flatMap((position) => position.skills ?? [])
          )
        )
    ),
  ]
  const configuredSkills = locale === "en" ? resume.skillsEn : resume.skillsZh
  const skills: string[] =
    configuredSkills.length > 0 ? configuredSkills : derivedSkills
  const headline =
    (locale === "en" ? resume.headlineEn : resume.headlineZh) || t("tagline")
  const summary =
    (locale === "en" ? resume.summaryEn : resume.summaryZh) || profile.bio

  return (
    <div className="resume-page mx-auto min-h-svh max-w-4xl px-4 py-8 print:max-w-none print:p-0">
      <style>{`@media print {
        @page { size: A4; margin: 0; background: #ffffff; }
        :root {
          --background: #ffffff;
          --foreground: #18181b;
          --muted: #f4f4f5;
          --muted-foreground: #52525b;
          --border: #e4e4e7;
          --line: #d4d4d8;
        }
        html, body { background: #ffffff !important; color: #18181b !important; }
        .resume-page { padding: 12mm !important; }
        [data-swarm-dock], nextjs-portal { display: none !important; }
      }`}</style>
      <div className="mb-6 flex items-center justify-between print:hidden">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"
        >
          <ArrowLeftIcon className="size-4" />
          {t("backHome")}
        </Link>
        <ResumePrintButton label={t("print")} />
      </div>

      <article className="border-x border-line bg-background p-8 print:border-0 print:p-0">
        <header className="border-b border-line pb-8">
          <div className="flex items-start justify-between gap-8">
            <div>
              <p className="font-mono text-xs tracking-[0.2em] text-muted-foreground uppercase">
                {headline}
              </p>
              <h1 className="mt-4 text-5xl font-semibold tracking-tight">
                {profile.displayName}
              </h1>
              <p className="mt-2 text-lg text-muted-foreground">
                {profile.jobTitle}
              </p>
            </div>
            <BrandMark className="size-16 shrink-0" />
          </div>

          <p className="mt-8 max-w-2xl text-base text-pretty text-muted-foreground">
            {summary}
          </p>

          {resume.showContact && (
            <div className="mt-6 flex flex-wrap gap-x-5 gap-y-2 font-mono text-xs text-muted-foreground">
              <a
                className="inline-flex items-center gap-1.5 hover:text-foreground"
                href={`mailto:${email}`}
              >
                <MailIcon className="size-3.5" />
                {email}
              </a>
              <span>{profile.address}</span>
              <a
                className="inline-flex items-center gap-1.5 hover:text-foreground"
                href={profile.website}
                target="_blank"
                rel="noopener"
              >
                {profile.website.replace(/^https?:\/\//, "")}
                <ArrowUpRightIcon className="size-3.5" />
              </a>
            </div>
          )}
        </header>

        {resume.showExperience && (
          <section className="border-b border-line py-8">
            <h2 className="text-xl font-medium">{t("experience")}</h2>
            <div className="mt-5 space-y-7">
              {experiences.map((experience) => (
                <div key={experience.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-medium">
                      {experience.id === "independent"
                        ? portfolio("experience.independent.positionTitle")
                        : experience.positions[0]?.title}
                      <span className="text-muted-foreground"> · </span>
                      {experience.companyName}
                    </h3>
                    <span className="font-mono text-xs text-muted-foreground">
                      {formatPeriod(
                        experience.positions[0]?.employmentPeriod.start ?? "",
                        experience.positions[0]?.employmentPeriod.end,
                        locale,
                        t("present")
                      )}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {experience.id === "independent"
                      ? portfolio("experience.independent.description")
                      : (experience.positions[0]?.description ?? "")}
                  </p>
                  <p className="mt-2 font-mono text-xs text-muted-foreground">
                    {experience.id === "independent"
                      ? portfolio("experience.independent.location")
                      : (experience.location ?? "")}
                    {(experience.id === "independent"
                      ? portfolio("experience.independent.locationType")
                      : experience.locationType) && (
                      <>
                        {" · "}
                        {experience.id === "independent"
                          ? portfolio("experience.independent.locationType")
                          : experience.locationType}
                      </>
                    )}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {resume.showProjects && (
          <section className="border-b border-line py-8">
            <h2 className="text-xl font-medium">{t("projects")}</h2>
            <div className="mt-5 space-y-6">
              {projects.map((project) => (
                <div key={project.id} className="break-inside-avoid">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-medium">{project.title}</h3>
                    <span className="font-mono text-xs text-muted-foreground">
                      {formatPeriod(
                        project.period.start,
                        project.period.end,
                        locale,
                        t("present")
                      )}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {project.description}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {project.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-full border border-line px-2 py-0.5 font-mono text-[10px] text-muted-foreground"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                  {project.link && (
                    <a
                      className="mt-2 inline-flex items-center gap-1 font-mono text-xs text-muted-foreground hover:text-foreground print:hidden"
                      href={project.link}
                      target="_blank"
                      rel="noopener"
                    >
                      {t("openProject")}
                      <ArrowUpRightIcon className="size-3" />
                    </a>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {resume.showEducation && education.length > 0 && (
          <section className="border-b border-line py-8">
            <h2 className="text-xl font-medium">{t("education")}</h2>
            <div className="mt-5 space-y-4">
              {education.map((item) => (
                <div key={item.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-medium">{item.school}</h3>
                    <span className="font-mono text-xs text-muted-foreground">
                      {formatPeriod(
                        item.period.start,
                        item.period.end,
                        locale,
                        t("present")
                      )}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {[item.degree, item.fieldOfStudy]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {resume.showSkills && (
          <section className="border-b border-line py-8">
            <h2 className="text-xl font-medium">{t("skills")}</h2>
            <div className="mt-4 flex flex-wrap gap-1.5">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="rounded-full border border-line px-2.5 py-1 font-mono text-xs"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>
        )}

        {resume.showContact && (
          <section className="py-8">
            <h2 className="text-xl font-medium">{t("contact")}</h2>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 font-mono text-sm">
              {socialLinks.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground"
                >
                  {social.platform}
                  {social.handle ? ` · ${social.handle}` : ""}
                  <ArrowUpRightIcon className="size-3.5" />
                </a>
              ))}
            </div>
            <p className="mt-6 text-xs text-muted-foreground print:hidden">
              {t("printHint")}
            </p>
          </section>
        )}
      </article>
    </div>
  )
}
