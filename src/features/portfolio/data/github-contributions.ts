import "server-only"

import { GITHUB_USERNAME } from "@/config/site"
import { getCachedContributions } from "@/registry/components/github-contributions/lib/get-cached-contributions"

export function getGitHubContributions(endpoint?: string) {
  return getCachedContributions(GITHUB_USERNAME, endpoint)
}
