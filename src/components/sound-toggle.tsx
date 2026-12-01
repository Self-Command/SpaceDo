"use client"

import { Volume2Icon, VolumeXIcon } from "lucide-react"
import { useTranslations } from "next-intl"
import { useHotkeys } from "react-hotkeys-hook"

import { toggleSoundEnabled, useSoundEnabled } from "@/hooks/use-sound-enabled"
import { Button } from "@/components/ui/button"
import { Kbd } from "@/components/ui/kbd"
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"

export function SoundToggle() {
  const t = useTranslations("sound")
  const [soundEnabled, setSoundEnabled] = useSoundEnabled()

  const switchSound = () => {
    setSoundEnabled((current) => toggleSoundEnabled(current))
  }

  useHotkeys("m", switchSound)

  const label = soundEnabled ? t("mute") : t("unmute")

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            className="relative touch-manipulation border-none"
            variant="ghost"
            size="icon-sm"
            aria-label={label}
            aria-pressed={soundEnabled}
            onClick={switchSound}
          >
            <span
              className="absolute size-12 pointer-fine:hidden"
              aria-hidden
            />
            {soundEnabled ? (
              <Volume2Icon className="size-4" aria-hidden />
            ) : (
              <VolumeXIcon className="size-4" aria-hidden />
            )}
          </Button>
        }
      />
      <TooltipContent className="pr-2 pl-3">
        <div className="flex items-center gap-3">
          {label}
          <Kbd>M</Kbd>
        </div>
      </TooltipContent>
    </Tooltip>
  )
}
