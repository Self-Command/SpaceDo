import { getTranslations } from "next-intl/server"

import { LICENSE, SOURCE_CODE_GITHUB_URL } from "@/config/site"
import type { BuildInfo } from "@/lib/build-info"
import { getBuildInfo, getDeployTarget, getStack } from "@/lib/build-info"
import { cn } from "@/lib/utils"
import { BrandSignature } from "@/components/brand-signature"
import { BRAND_NAME } from "@/components/brand-wordmark"
import { SiteFooterInteractiveLogotype } from "@/components/site-footer-brand"
import {
  getPublicProfile,
  getPublicSocialLinks,
} from "@/features/content/public-content"
import { SOCIAL } from "@/features/portfolio/data/social-links"

// Imported here rather than through `@/config/site`, which client components
// pull in, to keep the manifest out of client bundles.
// Precomputed by `pnpm registry:build`, so the count costs no registry import.
import registryStats from "../../registry-stats.json"

const INSPIRED_BY = [
  "Tailwind CSS",
  "shadcn/ui",
  "Vercel",
  "Apple",
  "Evil Charts",
  "Devouring Details",
  "Skiper UI",
  "Making Software",
]

const OPENPANEL_URL =
  "https://openpanel.dev?utm_source=www.spacedo.org&utm_medium=referral&utm_campaign=footer"

// Not derived from `SITE_INFO.url`: that follows `NEXT_PUBLIC_APP_URL` and
// would read `yourname.localhost` in dev.
const SITE_TITLE = BRAND_NAME

export async function SiteFooterCad({ locale }: { locale: "zh" | "en" }) {
  const t = await getTranslations({ locale, namespace: "footer" })
  const [profile, socialLinks] = await Promise.all([
    getPublicProfile(locale),
    getPublicSocialLinks(),
  ])
  const byPlatform = new Map(socialLinks.map((link) => [link.platform, link]))
  const xLink = byPlatform.get("x") ?? {
    handle: SOCIAL.x.handle,
    url: SOCIAL.x.href,
  }
  const githubLink = byPlatform.get("github") ?? {
    handle: SOCIAL.github.handle,
    url: SOCIAL.github.href,
  }
  const bilibiliLink = byPlatform.get("bilibili") ?? {
    handle: SOCIAL.bilibili.handle,
    url: SOCIAL.bilibili.href,
  }

  const build = getBuildInfo()
  const stack = getStack()
  const deployTarget = getDeployTarget()
  const analyticsEnabled = Boolean(process.env.NEXT_PUBLIC_OPENPANEL_CLIENT_ID)

  return (
    <footer className="max-w-screen overflow-x-clip px-2">
      <div className="mx-auto border-x border-x-line group-has-data-[slot=layout-wide]/layout:container md:max-w-3xl">
        <div className="screen-line-top screen-line-bottom before:z-1">
          <div className="stripe-divider h-12" />
        </div>

        <div className="relative">
          <div className="screen-line-bottom flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 px-4 py-3">
            <span className="text-3xl/none font-medium text-background [-webkit-text-stroke:1px_var(--foreground)] [paint-order:stroke_fill]">
              {SITE_TITLE}
            </span>
            <span className="text-sm text-muted-foreground">
              {t("subtitle")}
            </span>
          </div>

          <dl className="grid grid-cols-2 gap-px bg-line font-mono md:grid-cols-4">
            <Field label={t("craftedBy")}>
              <a
                className="link-underline"
                href={xLink.url}
                target="_blank"
                rel="noopener"
              >
                {xLink.handle}
              </a>
            </Field>

            <Field label={t("build")}>
              <BuildValue
                build={build}
                labels={{
                  unavailable: t("unavailable"),
                  local: t("local"),
                  production: t("production"),
                  preview: t("preview"),
                }}
              />
            </Field>

            <Field label={t("date")}>
              <time dateTime={build.date}>{build.date}</time>
            </Field>

            <Field label={t("registry")}>
              {t("items", { count: registryStats.total })}
            </Field>

            <Field label={t("deployedOn")}>
              {deployTarget === "Local" ? t("local") : deployTarget}
            </Field>

            <Field label={t("sourceCode")}>
              <a
                className="link-underline"
                href={SOURCE_CODE_GITHUB_URL}
                target="_blank"
                rel="noopener"
              >
                GitHub
              </a>
            </Field>

            <Field label={t("license")}>
              <a
                className="link-underline"
                href={LICENSE.url}
                target="_blank"
                rel="noopener"
              >
                {LICENSE.name}
              </a>
            </Field>

            <Field label={t("typeface")}>
              <a
                className="link-underline"
                href="https://vercel.com/font"
                target="_blank"
                rel="noopener"
              >
                Geist
              </a>
            </Field>

            <Field className="col-span-2" label={t("stack")}>
              <ul className="flex flex-col gap-1">
                {stack.map(({ name, version }) => (
                  <li key={name}>
                    {name}@{version}
                  </li>
                ))}
              </ul>
            </Field>

            <Field label={t("analytics")}>
              {analyticsEnabled ? (
                <a
                  className="link-underline"
                  href={OPENPANEL_URL}
                  target="_blank"
                  rel="noopener"
                >
                  OpenPanel
                </a>
              ) : (
                <span className="text-muted-foreground">{t("off")}</span>
              )}
            </Field>

            <Field label={t("forAgents")}>
              <ul className="flex flex-col gap-1">
                <li>
                  <a
                    className="link-underline"
                    href="/llms.txt"
                    target="_blank"
                    rel="noopener"
                  >
                    llms.txt
                  </a>
                </li>
                <li>
                  <a
                    className="link-underline"
                    href="/index.md"
                    target="_blank"
                    rel="noopener"
                  >
                    index.md
                  </a>
                </li>
              </ul>
            </Field>

            <Field className="col-span-2" label={t("inspiredBy")}>
              <ol className="-mx-4 grid grid-cols-2 gap-x-px gap-y-1">
                {INSPIRED_BY.map((name) => (
                  <li className="px-4" key={name}>
                    {name}
                  </li>
                ))}
              </ol>
            </Field>

            <Field label={t("links")}>
              <ul className="flex flex-col gap-1">
                <li>
                  <a
                    className="link-underline"
                    href={xLink.url}
                    target="_blank"
                    rel="noopener"
                  >
                    X
                  </a>
                </li>
                <li>
                  <a
                    className="link-underline"
                    href={githubLink.url}
                    target="_blank"
                    rel="noopener"
                  >
                    GitHub
                  </a>
                </li>
                <li>
                  <a
                    className="link-underline"
                    href={bilibiliLink.url}
                    target="_blank"
                    rel="noopener"
                  >
                    Bilibili
                  </a>
                </li>
              </ul>
            </Field>

            <Field label={t("approvedBy")}>
              <div className="flex h-full flex-col justify-end gap-2">
                <BrandSignature loop hold={2600} text={profile.displayName} />
                <span className="border-t border-line pt-2 font-sans text-sm/none font-medium tracking-wide uppercase">
                  {profile.displayName}
                </span>
              </div>
            </Field>
          </dl>
        </div>
      </div>

      <SiteFooterInteractiveLogotype />

      <div className="h-(--fade-bottom-height)" />
      <div className="pb-[env(safe-area-inset-bottom,0)]" />
    </footer>
  )
}

function BuildValue({
  build,
  labels,
}: {
  build: BuildInfo
  labels: {
    unavailable: string
    local: string
    production: string
    preview: string
  }
}) {
  if (!build.commitShortSha) {
    return <span className="text-muted-foreground">{labels.unavailable}</span>
  }

  return (
    <>
      {build.commitUrl ? (
        <a
          className="link-underline"
          href={build.commitUrl}
          target="_blank"
          rel="noopener"
        >
          {build.commitShortSha}
        </a>
      ) : (
        build.commitShortSha
      )}

      {build.environment !== "production" && (
        <span className="text-muted-foreground">
          {" "}
          (
          {build.environment === "development"
            ? labels.local
            : build.environment === "preview"
              ? labels.preview
              : build.environment}
          )
        </span>
      )}
    </>
  )
}

function Field({
  className,
  label,
  children,
}: {
  className?: string
  label: string
  children: React.ReactNode
}) {
  return (
    <div
      className={cn(
        "flex min-w-0 flex-col gap-1 bg-background px-4 py-3",
        className
      )}
    >
      <dt className="text-[0.625rem]/4 font-medium tracking-wider text-muted-foreground uppercase">
        {label}
      </dt>
      <dd className="flex-1 text-sm">{children}</dd>
    </div>
  )
}
