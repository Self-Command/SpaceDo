export function parseAdminGithubUsernames(value: string | undefined) {
  return (value ?? "")
    .split(",")
    .map((username) => username.trim().toLowerCase())
    .filter(Boolean)
}

export function isAdminGithubUsernameAllowed(
  username: unknown,
  value: string | undefined
) {
  return (
    typeof username === "string" &&
    parseAdminGithubUsernames(value).includes(username.toLowerCase())
  )
}
