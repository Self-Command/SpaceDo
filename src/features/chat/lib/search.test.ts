import { describe, expect, it } from "vitest"

import type { CorpusEntry } from "../types"
import { searchCorpus, tokenize } from "./search"

const entries: CorpusEntry[] = [
  {
    id: "project:spacedo",
    kind: "project",
    title: "SpaceDo",
    url: "/#projects",
    keywords: ["Next.js", "portfolio"],
    text: "A personal portfolio built with Next.js.",
    question: "Tell me about SpaceDo",
  },
  {
    id: "experience:independent",
    kind: "experience",
    title: "独立开发经历",
    url: "/#experience",
    keywords: ["独立开发", "Agent"],
    text: "使用 Agent 工具独立开发产品。",
    question: "你的独立开发经历是什么？",
  },
]

describe("chat corpus search", () => {
  it("finds Latin project terms", () => {
    expect(searchCorpus("Next.js portfolio", entries, 2)[0]?.entry.id).toBe(
      "project:spacedo"
    )
  })

  it("finds Chinese terms using bigrams", () => {
    expect(tokenize("你的项目经历")).toContain("经历")
    expect(searchCorpus("独立开发经历", entries, 2)[0]?.entry.id).toBe(
      "experience:independent"
    )
  })
})
