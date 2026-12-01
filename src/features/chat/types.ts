export type ChatLocale = "zh" | "en"

export type CorpusEntryKind =
  | "profile"
  | "project"
  | "experience"
  | "writing"
  | "component"
  | "bookmark"

export type CorpusEntry = {
  id: string
  kind: CorpusEntryKind
  title: string
  url: string
  keywords: string[]
  text: string
  question: string
}

export type ChatMetadata = {
  sources?: string[]
  suggestions?: string[]
}
