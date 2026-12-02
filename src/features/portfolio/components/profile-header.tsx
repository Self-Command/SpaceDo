import { getTranslations } from "next-intl/server"

import { imageFitStyle } from "@/config/image-fit"
import type { User } from "@/features/portfolio/types/user"

import { BrandMarkIsometric } from "./brand-mark-isometric"
import { DiameterDimension } from "./diameter-dimension"
import { ProfileTaglines } from "./profile-taglines"
import { PronounceMyName } from "./pronounce-my-name"

export async function ProfileHeader({ profile }: { profile: User }) {
  const a11y = await getTranslations("a11y")

  return (
    <div className="screen-line-top screen-line-bottom grid grid-cols-[auto_1fr] grid-rows-[1fr_auto] overflow-y-clip border-x border-x-line after:z-1">
      <figure className="relative col-span-2 p-2 sm:col-span-1 sm:col-start-2 sm:p-4">
        <BrandMarkIsometric />
      </figure>

      <div className="flex flex-col sm:row-span-2 sm:row-start-1">
        <div className="screen-line-top mt-auto shrink-0 border-r border-line">
          <div className="-mx-px my-0 flex outline-none">
            <div className="relative z-10 size-30 rounded-full min-[24rem]:size-32 sm:size-40">
              <img
                className="block size-full rounded-[inherit] select-none dark:hidden"
                style={imageFitStyle("avatar")}
                src={profile.avatarOutline}
                alt={a11y("avatarOutline")}
              />
              <img
                className="hidden size-full rounded-[inherit] select-none dark:block"
                style={imageFitStyle("avatar")}
                src={profile.avatarMonochrome}
                alt={a11y("avatarMonochrome")}
              />
              <div className="pointer-events-none absolute inset-0 rounded-[inherit] inset-ring-1 inset-ring-foreground dark:inset-ring-foreground/20" />

              {/* The label assumes size-40 (sm+); the gutter fits it from lg. */}
              <DiameterDimension
                className="-z-1 hidden lg:block"
                diameter={160}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col">
        <div className="z-1 mt-auto border-t border-line">
          <div className="flex -translate-x-px items-center gap-2 pl-4">
            <h1 className="-translate-y-px text-3xl/none font-medium tracking-tight">
              {profile.displayName}
            </h1>

            {profile.namePronunciationUrl && (
              <PronounceMyName
                namePronunciationUrl={profile.namePronunciationUrl}
              />
            )}
          </div>

          <ProfileTaglines className="h-12.5 border-t border-line py-1 pl-4 sm:h-9">
            {profile.taglines}
          </ProfileTaglines>
        </div>
      </div>
    </div>
  )
}
