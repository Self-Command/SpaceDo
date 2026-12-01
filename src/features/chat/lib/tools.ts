import { tool } from "ai"
import { z } from "zod"

import {
  MAX_READ_ENTRIES,
  MAX_SEARCH_HITS,
  MAX_TOOL_RESULT_CHARS,
} from "../limits"
import type { CorpusEntry } from "../types"
import { searchCorpus } from "./search"

function preview(entry: CorpusEntry) {
  const first = entry.text
    .split("\n")
    .map((line) => line.replace(/^[-*]\s*/, "").trim())
    .find(Boolean)

  if (!first) return entry.title
  return first.length > 140 ? `${first.slice(0, 137).trimEnd()}…` : first
}

export function createChatTools(
  entries: readonly CorpusEntry[],
  onEntries: (entries: CorpusEntry[]) => void
) {
  return {
    search: tool({
      description:
        "Search SpaceDo's published projects, experience, writing, bookmarks, and docs. Returns ids, titles, kinds, and short previews. Search before reading.",
      inputSchema: z.object({
        query: z.string().min(2).max(200),
      }),
      execute: ({ query }) => ({
        hits: searchCorpus(query, entries, MAX_SEARCH_HITS).map(
          ({ entry }) => ({
            id: entry.id,
            title: entry.title,
            kind: entry.kind,
            preview: preview(entry),
          })
        ),
      }),
    }),
    read: tool({
      description:
        "Read full text for ids returned by search. Read only the entries needed for the answer.",
      inputSchema: z.object({
        ids: z.array(z.string().max(160)).min(1).max(MAX_READ_ENTRIES),
      }),
      execute: ({ ids }) => {
        const selected: CorpusEntry[] = []
        const notFound: string[] = []
        const seen = new Set<string>()

        for (const id of ids) {
          if (seen.has(id)) continue
          seen.add(id)
          const entry = entries.find((candidate) => candidate.id === id)
          if (entry) selected.push(entry)
          else notFound.push(id)
        }

        let budget = MAX_TOOL_RESULT_CHARS
        const read: Array<{
          id: string
          title: string
          url: string
          text: string
        }> = []
        let truncated = false

        for (const entry of selected) {
          if (budget <= 0) {
            truncated = true
            break
          }

          const text = entry.text.slice(0, budget)
          if (text.length < entry.text.length) truncated = true
          budget -= text.length
          read.push({
            id: entry.id,
            title: entry.title,
            url: entry.url,
            text,
          })
        }

        onEntries(selected)
        return {
          entries: read,
          truncated,
          ...(notFound.length > 0 ? { notFound } : {}),
        }
      },
    }),
  }
}
