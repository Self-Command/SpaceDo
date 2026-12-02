import "server-only"

import type { Metadata } from "next"
import { isLocale } from "@/i18n/config"
import { messages } from "@/i18n/messages"

export type AdminMetadataPage =
  | "overview"
  | "blog"
  | "newPost"
  | "editPost"
  | "bookmarks"
  | "education"
  | "experience"
  | "newExperience"
  | "editExperience"
  | "media"
  | "pageText"
  | "profile"
  | "projects"
  | "techStack"
  | "newProject"
  | "editProject"
  | "settings"
  | "socialLinks"
  | "signIn"
  | "resume"
  | "analytics"
  | "chat"

export async function getAdminPageMetadata(
  locale: string,
  page: AdminMetadataPage
): Promise<Metadata> {
  const resolved = isLocale(locale) ? locale : "zh"

  return { title: messages[resolved].admin.meta.pages[page] }
}
