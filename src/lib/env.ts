import "server-only"

import { z } from "zod"

import {
  isAdminGithubUsernameAllowed as isAllowedGithubUsername,
  parseAdminGithubUsernames,
} from "./admin-access"

const serverEnvSchema = z.object({
  DATABASE_URL: z.string().min(1),
  BETTER_AUTH_SECRET: z.string().min(32),
  BETTER_AUTH_URL: z.string().url(),
  GITHUB_CLIENT_ID: z.string().default(""),
  GITHUB_CLIENT_SECRET: z.string().default(""),
  /** Comma-separated GitHub accounts allowed into the admin panel. */
  ADMIN_GITHUB_USERNAME: z.string().min(1),
  /** Directory where uploaded media files are stored. */
  UPLOADS_DIR: z.string().default("./uploads"),
})

type ServerEnv = z.infer<typeof serverEnvSchema>

let cached: ServerEnv | undefined

export function getServerEnv(): ServerEnv {
  cached ??= serverEnvSchema.parse(process.env)
  return cached
}

// Parsed lazily so `next build` can prerender public pages without secrets.
export const env = new Proxy({} as ServerEnv, {
  get(_, key: string) {
    return getServerEnv()[key as keyof ServerEnv]
  },
})

export function hasDatabaseUrl() {
  return Boolean(process.env.DATABASE_URL?.trim())
}

export function getAdminGithubUsernames() {
  return parseAdminGithubUsernames(process.env.ADMIN_GITHUB_USERNAME)
}

export function isAdminGithubUsernameAllowed(username: unknown) {
  return isAllowedGithubUsername(username, process.env.ADMIN_GITHUB_USERNAME)
}

export function isAdminConfigured() {
  const secret = process.env.BETTER_AUTH_SECRET?.trim() ?? ""
  const hasGithubOAuth = Boolean(
    process.env.GITHUB_CLIENT_ID?.trim() &&
    process.env.GITHUB_CLIENT_SECRET?.trim()
  )

  return Boolean(
    process.env.DATABASE_URL?.trim() &&
    secret.length >= 32 &&
    process.env.BETTER_AUTH_URL?.trim() &&
    process.env.ADMIN_GITHUB_USERNAME?.trim() &&
    (hasGithubOAuth || isAdminDevLoginEnabled())
  )
}

export function isAdminDevLoginEnabled() {
  return (
    process.env.NODE_ENV !== "production" &&
    process.env.ADMIN_DEV_LOGIN === "true"
  )
}
