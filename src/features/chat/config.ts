import { decodeEmail } from "@/utils/string"

import { USER } from "@/features/portfolio/data/user"

export const CHAT_MODEL =
  process.env.CHAT_MODEL_OVERRIDE || "nvidia/nemotron-3-super-120b-a12b:free"
export const CHAT_ENDPOINT = "https://openrouter.ai/api/v1"
export const CHAT_PROMPT_NAME = "space-do-chat"
export const CONTACT_EMAIL = decodeEmail(USER.emailB64)
