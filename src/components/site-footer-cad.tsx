import { getTranslations } from "next-intl/server"

import { FOOTER_ITEMS, LICENSE, SOURCE_CODE_GITHUB_URL } from "@/config/site"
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
import {
  getPublicFooter,
  getPublicIntegrations,
  type FooterLink,
  type PublicFooterItem,
} from "@/features/content/site-config-content"
import { getContentConfig } from "@/features/portfolio/data/queries"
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
  "https://openpanel.dev?utm_source=dev.spacedo.org&utm_medium=referral&utm_campaign=footer"

// Not derived from `SITE_INFO.url`: that follows `NEXT_PUBLIC_APP_URL` and
// would read `yourname.localhost` in dev.
const SITE_TITLE = BRAND_NAME

export async function SiteFooterCad({ locale }: { locale: "zh" | "en" }) {
  const t = await getTranslations({ locale, namespace: "footer" })
  const [profile, socialLinks, footerOverride, contentConfig, integrations] =
    await Promise.all([
      getPublicProfile(locale),
      getPublicSocialLinks(),
      getPublicFooter(locale),
      getContentConfig().catch(() => null),
      getPublicIntegrations(),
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
  const footerLinks: FooterLink[] = footerOverride?.links ?? [
    { label: "X", href: xLink.url },
    { label: "GitHub", href: githubLink.url },
    { label: "Bilibili", href: bilibiliLink.url },
  ]
  const footerTitle = footerOverride?.title ?? SITE_TITLE
  const footerDescription = footerOverride?.description ?? t("subtitle")
  const footerItems: PublicFooterItem[] =
    footerOverride?.items ?? FOOTER_ITEMS.map((item) => ({ ...item }))

  const build = getBuildInfo()
  const stack = getStack()
  const deployTarget = getDeployTarget()
  const analyticsEnabled = Boolean(
    contentConfig?.analytics.enabled !== false &&
    (contentConfig?.analytics.openpanelClientId ||
      process.env.NEXT_PUBLIC_OPENPANEL_CLIENT_ID) &&
    integrations.insights?.enabled !== false
  )

  return (
    <footer className="max-w-screen overflow-x-clip px-2">
      <div className="mx-auto border-x border-x-line group-has-data-[slot=layout-wide]/layout:container md:max-w-3xl">
        <div className="screen-line-top screen-line-bottom before:z-1">
          <div className="stripe-divider h-12" />
        </div>

        <div className="relative">
          <div className="screen-line-bottom flex flex-wrap items-baseline justify-between gap-x-4 gap-y-2 px-4 py-3">
            <span className="text-3xl/none font-medium text-background [-webkit-text-stroke:1px_var(--foreground)] [paint-order:stroke_fill]">
              {footerTitle}
            </span>
            <span className="text-sm text-muted-foreground">
              {footerDescription}
            </span>
          </div>

          <dl className="grid grid-cols-2 gap-px bg-line font-mono md:grid-cols-4">
            {footerItems.map((item, index) => (
              <FooterField
                key={`${item.key}:${index}`}
                item={item}
                label={item.label ?? t(item.key)}
                xLink={xLink}
                build={build}
                deployTarget={deployTarget}
                stack={stack}
                analyticsEnabled={analyticsEnabled}
                footerLinks={footerLinks}
                profileName={profile.displayName}
                labels={{
                  unavailable: t("unavailable"),
                  local: t("local"),
                  production: t("production"),
                  preview: t("preview"),
                  items: t("items", { count: registryStats.total }),
                  off: t("off"),
                  custom: t("custom"),
                }}
              />
            ))}

            {footerOverride?.columns.map((column, index) => (
              <Field
                className="col-span-2"
                key={`${index}:${column.title}`}
                label={column.title}
              >
                <div className="flex flex-col gap-2">
                  {column.body && (
                    <p className="text-muted-foreground">{column.body}</p>
                  )}
                  {column.links.length > 0 && (
                    <ul className="flex flex-col gap-1">
                      {column.links.map((link) => (
                        <li key={`${link.label}:${link.href}`}>
                          <FooterAnchor link={link} />
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </Field>
            ))}
          </dl>

          {footerOverride?.copyright && (
            <p className="border-t border-line px-4 py-3 text-xs text-muted-foreground">
              {footerOverride.copyright}
            </p>
          )}
        </div>
      </div>

      <SiteFooterInteractiveLogotype />

      <div className="h-(--fade-bottom-height)" />
      <div className="pb-[env(safe-area-inset-bottom,0)]" />
    </footer>
  )
}

function FooterField({
  analyticsEnabled,
  build,
  deployTarget,
  footerLinks,
  item,
  label,
  labels,
  profileName,
  stack,
  xLink,
}: {
  analyticsEnabled: boolean
  build: BuildInfo
  deployTarget: string
  footerLinks: FooterLink[]
  item: PublicFooterItem
  label: string
  labels: {
    custom: string
    items: string
    local: string
    off: string
    preview: string
    production: string
    unavailable: string
  }
  profileName: string
  stack: ReturnType<typeof getStack>
  xLink: { handle: string; url: string }
}) {
  const className =
    item.key === "stack" || item.key === "inspiredBy" ? "col-span-2" : undefined
  const customLink =
    item.href && item.value ? { href: item.href, label: item.value } : undefined

  switch (item.key) {
    case "craftedBy":
      return (
        <Field className={className} label={label}>
          <FooterAnchor
            link={{
              href: item.href ?? xLink.url,
              label: item.value ?? xLink.handle,
            }}
          />
        </Field>
      )
    case "build":
      return (
        <Field className={className} label={label}>
          {item.value ? (
            item.value
          ) : (
            <BuildValue build={build} labels={labels} />
          )}
        </Field>
      )
    case "date":
      return (
        <Field className={className} label={label}>
          <time dateTime={build.date}>{item.value ?? build.date}</time>
        </Field>
      )
    case "registry":
      return (
        <Field className={className} label={label}>
          {item.value ?? labels.items}
        </Field>
      )
    case "deployedOn":
      return (
        <Field className={className} label={label}>
          {item.value ??
            (deployTarget === "Local" ? labels.local : deployTarget)}
        </Field>
      )
    case "sourceCode":
      return (
        <Field className={className} label={label}>
          <FooterAnchor
            link={{
              href: item.href ?? SOURCE_CODE_GITHUB_URL,
              label: item.value ?? "GitHub",
            }}
          />
        </Field>
      )
    case "license":
      return (
        <Field className={className} label={label}>
          <FooterAnchor
            link={{
              href: item.href ?? LICENSE.url,
              label: item.value ?? LICENSE.name,
            }}
          />
        </Field>
      )
    case "typeface":
      return (
        <Field className={className} label={label}>
          <FooterAnchor
            link={{
              href: item.href ?? "https://vercel.com/font",
              label: item.value ?? "Geist",
            }}
          />
        </Field>
      )
    case "stack":
      return (
        <Field className={className} label={label}>
          {item.value ? (
            <p>{item.value}</p>
          ) : (
            <ul className="flex flex-col gap-1">
              {stack.map(({ name, version }) => (
                <li key={name}>
                  {name}@{version}
                </li>
              ))}
            </ul>
          )}
        </Field>
      )
    case "analytics":
      return (
        <Field className={className} label={label}>
          {customLink ? (
            <FooterAnchor link={customLink} />
          ) : item.value ? (
            <span>{item.value}</span>
          ) : analyticsEnabled ? (
            <FooterAnchor link={{ href: OPENPANEL_URL, label: "OpenPanel" }} />
          ) : (
            <span className="text-muted-foreground">{labels.off}</span>
          )}
        </Field>
      )
    case "forAgents":
      return (
        <Field className={className} label={label}>
          {customLink ? (
            <FooterAnchor link={customLink} />
          ) : item.value ? (
            <span>{item.value}</span>
          ) : (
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
          )}
        </Field>
      )
    case "inspiredBy": {
      const names = item.value
        ? item.value
            .split(/\r?\n|,/)
            .map((name) => name.trim())
            .filter(Boolean)
        : INSPIRED_BY

      return (
        <Field className={className} label={label}>
          <ol className="-mx-4 grid grid-cols-2 gap-x-px gap-y-1">
            {names.map((name) => (
              <li className="px-4" key={name}>
                {name}
              </li>
            ))}
          </ol>
        </Field>
      )
    }
    case "links":
      return (
        <Field className={className} label={label}>
          <ul className="flex flex-col gap-1">
            {footerLinks.map((link) => (
              <li key={`${link.label}:${link.href}`}>
                <FooterAnchor link={link} />
              </li>
            ))}
          </ul>
        </Field>
      )
    case "approvedBy": {
      const signatureText = item.value ?? profileName

      return (
        <Field className={className} label={label}>
          <div className="flex h-full flex-col justify-end gap-2">
            <BrandSignature loop hold={2600} text={signatureText} />
            <span className="border-t border-line pt-2 font-sans text-sm/none font-medium tracking-wide uppercase">
              {signatureText}
            </span>
          </div>
        </Field>
      )
    }
    case "custom":
      return (
        <Field className={className} label={label}>
          {item.href ? (
            <FooterAnchor
              link={{
                href: item.href,
                label: item.value ?? item.href,
              }}
            />
          ) : (
            <span>{item.value ?? labels.custom}</span>
          )}
        </Field>
      )
  }
}

function FooterAnchor({ link }: { link: FooterLink }) {
  const external = /^https?:\/\//i.test(link.href)

  return (
    <a
      className="link-underline"
      href={link.href}
      {...(external ? { target: "_blank", rel: "noopener" } : {})}
    >
      {link.label}
    </a>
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
