"use client"

import { useCallback, useState } from "react"
import { useTranslations } from "next-intl"

import { toast } from "@/components/ui/toast"
import { CONSOLE_MEDIA_API_PATH } from "@/features/admin/lib/paths"

import { isAllowedMimeType, MEDIA_MAX_SIZE } from "../lib/constants"
import type { MediaItem, UploadMediaResponse } from "../types"

/** Uploads files to the media library and reports problems as toasts. */
export function useMediaUpload(options?: {
  onUploaded?: (items: MediaItem[]) => void
  folderId?: string | null
}) {
  const t = useTranslations("admin")
  const [isUploading, setIsUploading] = useState(false)
  const onUploaded = options?.onUploaded
  const folderId = options?.folderId ?? null

  const upload = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList)
      const rejected: string[] = []

      const accepted = files.filter((file) => {
        if (!isAllowedMimeType(file.type)) {
          rejected.push(`${file.name}: ${t("media.invalidType")}`)
          return false
        }
        if (file.size > MEDIA_MAX_SIZE) {
          rejected.push(`${file.name}: ${t("media.tooLarge")}`)
          return false
        }
        return true
      })

      let items: MediaItem[] = []
      let errors = rejected

      if (accepted.length > 0) {
        setIsUploading(true)

        try {
          const body = new FormData()
          accepted.forEach((file) => body.append("files", file))
          if (folderId) body.append("folderId", folderId)

          const response = await fetch(CONSOLE_MEDIA_API_PATH, {
            method: "POST",
            body,
          })
          const data =
            (await response.json()) as Partial<UploadMediaResponse> & {
              error?: string
            }

          items = data.items ?? []
          errors = [
            ...errors,
            ...(data.errors ?? []),
            ...(data.error ? [data.error] : []),
          ]
        } catch {
          errors = [...errors, t("media.uploadFailed")]
        } finally {
          setIsUploading(false)
        }
      }

      if (items.length > 0) {
        toast.add({
          type: "success",
          title: items.length === 1 ? t("media.uploaded") : t("media.uploaded"),
        })
        onUploaded?.(items)
      }

      if (errors.length > 0) {
        toast.add({
          type: "error",
          title:
            errors.length === 1
              ? t("media.uploadFailed")
              : t("media.uploadsFailed"),
          description: errors.join("\n"),
        })
      }

      return items
    },
    [folderId, onUploaded, t]
  )

  return { upload, isUploading }
}
