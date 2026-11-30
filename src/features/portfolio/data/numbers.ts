import synced from "./numbers.json"

/** Packages whose downloads `pnpm numbers:sync` adds up. */
export const NPM_PACKAGES: string[] = []

/**
 * `numbers.json` is written by `pnpm numbers:sync`; edit it only through that.
 */
export const NUMBERS = {
  ...synced,
  xFollowers: 0,
}
