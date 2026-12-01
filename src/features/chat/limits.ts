export const MAX_HISTORY_MESSAGES = 10
export const MAX_MESSAGE_LENGTH = 1_000
export const MAX_OUTPUT_TOKENS = 2_000
export const MAX_SEARCH_HITS = 5
export const MAX_READ_ENTRIES = 3
export const MAX_STEPS = 3
export const MAX_TURNS_PER_SESSION = 10
export const MAX_TOOL_RESULT_CHARS = 6_000
export const RATE_LIMIT = {
  requests: 20,
  windowMs: 60 * 60 * 1_000,
} as const
