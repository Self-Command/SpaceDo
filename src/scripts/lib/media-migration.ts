import type { StrapiFile } from "@/features/media/lib/strapi"
import type { MediaItem } from "@/features/media/types"

export type LocalMediaMigrationRow = {
  id: string
  key: string
  fileName: string
  mimeType: string
  alt: string
  provider: string
}

export type MediaMigrationReport = {
  mode: "apply" | "dry-run"
  total: number
  migrated: number
  skipped: number
  alreadyMigrated: number
  failed: { id: string; fileName: string; error: string }[]
}

export type MediaMigrationDependencies = {
  readFile: (key: string) => Promise<Uint8Array>
  upload: (file: File) => Promise<StrapiFile>
  updateAlt: (documentId: string, alt: string) => Promise<void>
  upsert: (file: StrapiFile, existingMediaId: string) => Promise<MediaItem>
  deleteStrapiFile: (documentId: string) => Promise<void>
}

export async function runMediaMigration({
  rows,
  apply,
  dependencies,
}: {
  rows: LocalMediaMigrationRow[]
  apply: boolean
  dependencies: MediaMigrationDependencies
}): Promise<MediaMigrationReport> {
  const report: MediaMigrationReport = {
    mode: apply ? "apply" : "dry-run",
    total: rows.length,
    migrated: 0,
    skipped: 0,
    alreadyMigrated: 0,
    failed: [],
  }

  for (const row of rows) {
    if (row.provider !== "local") {
      report.alreadyMigrated += 1
      continue
    }

    if (!apply) {
      report.skipped += 1
      continue
    }

    let uploadedDocumentId: string | null = null
    try {
      const data = await dependencies.readFile(row.key)
      const file = new File([new Uint8Array(data)], row.fileName, {
        type: row.mimeType,
      })
      const uploaded = await dependencies.upload(file)
      uploadedDocumentId = uploaded.documentId

      if (row.alt) {
        await dependencies.updateAlt(uploaded.documentId, row.alt)
      }

      await dependencies.upsert(
        {
          ...uploaded,
          alternativeText: row.alt,
        },
        row.id
      )
      report.migrated += 1
    } catch (error) {
      if (uploadedDocumentId) {
        await dependencies
          .deleteStrapiFile(uploadedDocumentId)
          .catch(() => undefined)
      }
      report.failed.push({
        id: row.id,
        fileName: row.fileName,
        error: error instanceof Error ? error.message : String(error),
      })
    }
  }

  return report
}
