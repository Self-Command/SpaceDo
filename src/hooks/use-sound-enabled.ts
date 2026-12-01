"use client"

import { useAtom } from "jotai"
import { atomWithStorage } from "jotai/utils"

export function resolveSoundDefault(value: string | undefined) {
  return value !== "false"
}

export function toggleSoundEnabled(current: boolean) {
  return !current
}

const soundEnabledAtom = atomWithStorage(
  "soundEnabled",
  resolveSoundDefault(process.env.NEXT_PUBLIC_SITE_SOUND_DEFAULT),
  undefined,
  { getOnInit: true }
)

export function useSoundEnabled() {
  return useAtom(soundEnabledAtom)
}
