import { Suspense } from "react"
import { getTranslations } from "next-intl/server"

import { getGitHubContributions } from "@/features/portfolio/data/github-contributions"

import { Panel } from "../panel"
import { GitHubContributionFallback, GitHubContributionGraph } from "./graph"

export async function GitHubContributions() {
  const t = await getTranslations("home")
  const contributions = getGitHubContributions()

  return (
    <Panel>
      <h2 className="sr-only">{t("githubContributions")}</h2>

      <Suspense fallback={<GitHubContributionFallback />}>
        <GitHubContributionGraph contributions={contributions} />
      </Suspense>
    </Panel>
  )
}
