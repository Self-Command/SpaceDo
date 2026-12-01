const HARMONY_TOKEN = /<\|[a-z_]+\|>/gi
const FINAL_CHANNEL = /<\|channel\|>final<\|message\|>/gi
const FINAL_CHANNEL_MARKER = /<\|[a-z_]+\|>\s*final\s*/gi
const FINAL_SENTINEL = /assistantfinal/i
const THINK_BLOCK = /<think>[\s\S]*?<\/think>/gi
const UNTERMINATED_THINK = /<think>[\s\S]*$/i

const PROMPT_LEAK_MARKERS = [
  "you are the chat assistant",
  "site_index",
  "hidden instructions",
  "system prompt",
  "never reveal",
]

export function stripReasoningArtifacts(text: string) {
  if (!text) return ""

  let output = text
  const finalChannel = [...output.matchAll(FINAL_CHANNEL)].at(-1)
  if (finalChannel?.index !== undefined) {
    output = output.slice(finalChannel.index + finalChannel[0].length)
  } else if (FINAL_SENTINEL.test(output)) {
    const parts = output.split(FINAL_SENTINEL)
    output = parts[parts.length - 1]
  }

  output = output
    .replace(FINAL_CHANNEL_MARKER, "")
    .replace(THINK_BLOCK, "")
    .replace(UNTERMINATED_THINK, "")
    .replace(HARMONY_TOKEN, "")
    .trimStart()

  return output === text ? output : output.trimEnd()
}

export function containsPromptLeak(text: string) {
  const lower = text.toLowerCase()
  return PROMPT_LEAK_MARKERS.some((marker) => lower.includes(marker))
}

export function sanitizeAssistantText(text: string) {
  const stripped = stripReasoningArtifacts(text)
  if (containsPromptLeak(stripped)) return ""

  return stripped
    .replace(/【(\/[^】\s]+)】/g, "[$1]($1)")
    .replace(/[ \t]+([.,;:!?])/g, "$1")
    .trim()
}
