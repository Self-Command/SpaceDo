import type { CorpusEntry } from "../types"

const LATIN_TOKEN = /[a-z0-9][a-z0-9+#.]*/giu
const HAN_RUN = /\p{Script=Han}+/gu

/**
 * A deliberately small lexical tokenizer. Chinese text becomes bigrams so a
 * contiguous query such as 你的项目 can still match without an embedding store.
 */
export function tokenize(text: string) {
  const normalized = text.toLowerCase()
  const tokens = new Set<string>()

  for (const token of normalized.match(LATIN_TOKEN) ?? []) {
    if (token.length > 1) tokens.add(token)
  }

  for (const run of normalized.match(HAN_RUN) ?? []) {
    if (run.length <= 2) {
      tokens.add(run)
      continue
    }

    for (let index = 0; index < run.length - 1; index += 1) {
      tokens.add(run.slice(index, index + 2))
    }
  }

  return [...tokens]
}

const TITLE_WEIGHT = 8
const KEYWORD_WEIGHT = 5
const TEXT_WEIGHT = 1

function countOccurrences(haystack: string, term: string) {
  let count = 0
  let index = haystack.indexOf(term)

  while (index !== -1) {
    count += 1
    index = haystack.indexOf(term, index + term.length)
  }

  return count
}

export function searchCorpus(
  query: string,
  entries: readonly CorpusEntry[],
  limit: number
) {
  const terms = tokenize(query)
  if (terms.length === 0) return []

  const haystacks = entries.map((entry) =>
    `${entry.title}\n${entry.keywords.join("\n")}\n${entry.text}`.toLowerCase()
  )
  const idf = new Map(
    terms.map((term) => {
      const frequency = haystacks.filter((haystack) =>
        haystack.includes(term)
      ).length
      return [term, Math.log(1 + entries.length / (1 + frequency))]
    })
  )

  return entries
    .map((entry, index) => {
      const title = entry.title.toLowerCase()
      const keywords = entry.keywords.join("\n").toLowerCase()
      const text = entry.text.toLowerCase()
      let score = 0
      let matched = 0

      for (const term of terms) {
        let termScore = 0
        if (title.includes(term)) termScore += TITLE_WEIGHT
        if (keywords.includes(term)) termScore += KEYWORD_WEIGHT
        termScore += Math.min(countOccurrences(text, term), 4) * TEXT_WEIGHT

        if (termScore > 0) matched += 1
        score += termScore * (idf.get(term) ?? 1)
      }

      return {
        entry,
        index,
        score: matched === 0 ? 0 : score * (matched / terms.length),
      }
    })
    .filter((hit) => hit.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map(({ entry, score }) => ({ entry, score }))
}
