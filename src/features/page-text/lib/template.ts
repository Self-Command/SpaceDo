import { SEO_VARIABLES, type SeoVariables } from "./pages"

const PLACEHOLDER = /\{(\w+)\}/g

// Separators left dangling when a variable at either end is empty, e.g.
// "{name} – {jobTitle}" without a job title.
const EDGE_SEPARATORS = /^[\s–—\-|·:,]+|[\s–—\-|·:,]+$/g

/**
 * Fills `{variable}` placeholders (missing values become empty) and tidies
 * the whitespace around them. Unknown placeholders are left as written.
 */
export function renderTemplate(
  template: string,
  variables: SeoVariables,
  { multiline = false }: { multiline?: boolean } = {}
) {
  const filled = template.replace(PLACEHOLDER, (match, key: string) =>
    key in SEO_VARIABLES ? (variables[key as keyof SeoVariables] ?? "") : match
  )

  if (!multiline) {
    return filled.replace(/\s+/g, " ").replace(EDGE_SEPARATORS, "")
  }

  // Keeps paragraphs: tidies each line, at most one blank line in a row.
  return filled
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
}

/** Placeholder names in `template` that are not in `allowed`. */
export function findUnknownVariables(
  template: string,
  allowed: readonly string[]
) {
  const unknown = new Set<string>()
  for (const [, key] of template.matchAll(PLACEHOLDER)) {
    if (!allowed.includes(key)) unknown.add(key)
  }
  return [...unknown]
}
