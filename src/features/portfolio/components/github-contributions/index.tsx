import { Suspense } from "react"
import { getTranslations } from "next-intl/server"

import { getPublicIntegrations } from "@/features/content/site-config-content"
import { getGitHubContributions } from "@/features/portfolio/data/github-contributions"

import { Panel } from "../panel"
import { GitHubContributionFallback, GitHubContributionGraph } from "./graph"

export async function GitHubContributions() {
  const t = await getTranslations("home")
  const integrations = await getPublicIntegrations()
  const config = integrations.githubContributions

  if (config?.enabled === false) return null

  const contributions = getGitHubContributions(config?.endpoint)

  return (
    <Panel>
      <h2 className="sr-only">{t("githubContributions")}</h2>

      <Suspense fallback={<GitHubContributionFallback />}>
        <GitHubContributionGraph contributions={contributions} />
      </Suspense>
    </Panel>
  )
}
