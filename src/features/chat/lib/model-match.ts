function normalize(value: string) {
  return value
    .toLowerCase()
    .replace(/^~/, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

function tokens(value: string) {
  return new Set(normalize(value).split("-").filter(Boolean))
}

function scoreModel(requested: string, candidate: string) {
  const requestedNormalized = normalize(requested)
  const candidateNormalized = normalize(candidate)
  const requestedTokens = tokens(requested)
  const candidateTokens = tokens(candidate)
  const requestedTail =
    requestedNormalized.split("-").at(-1) ?? requestedNormalized
  const candidateTail =
    candidateNormalized.split("-").at(-1) ?? candidateNormalized
  const candidatePathTail = candidate
    .toLowerCase()
    .replace(/^~/, "")
    .split("/")
    .at(-1)

  let score = 0

  if (candidate === requested) return 1_000
  if (candidateNormalized === requestedNormalized) score += 200
  if (candidatePathTail === requestedNormalized) score += 160
  if (candidatePathTail?.startsWith(requestedNormalized)) score += 120
  if (candidatePathTail?.includes(requestedNormalized)) score += 80
  if (candidateTail === requestedTail) score += 40

  for (const token of requestedTokens) {
    if (candidateTokens.has(token)) score += 18
  }

  if (candidate.toLowerCase().includes(":batch")) score -= 200
  if (candidate.startsWith("~")) score += 12
  if (candidate.toLowerCase().includes(":free")) score += 4

  return score
}

export function pickBestModelMatch(
  requested: string,
  candidates: readonly string[]
) {
  const value = requested.trim()
  if (!value || candidates.length === 0) return null

  let best: { id: string; score: number } | null = null

  for (const candidate of candidates) {
    const score = scoreModel(value, candidate)
    if (score <= 0) continue
    if (
      !best ||
      score > best.score ||
      (score === best.score && candidate.length < best.id.length)
    ) {
      best = { id: candidate, score }
    }
  }

  return best?.id ?? null
}
