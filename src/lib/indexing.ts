/**
 * Keeps preview and development deployments out of search results without
 * changing the production build. This is read at request time by `robots.ts`.
 */
export function isNoindex(
  env: { SITE_NOINDEX?: string } = process.env as {
    SITE_NOINDEX?: string
  }
) {
  return env.SITE_NOINDEX === "true"
}
