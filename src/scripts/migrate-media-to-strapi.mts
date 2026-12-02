import { getDb, schema } from "@/db"
import { eq } from "drizzle-orm"

import { upsertStrapiMedia } from "@/features/media/data/media"
import { readMediaFile } from "@/features/media/lib/storage"
import {
  deleteStrapiFile,
  isStrapiMediaConfigured,
  updateStrapiAlt,
  uploadStrapiFile,
} from "@/features/media/lib/strapi"

import { runMediaMigration } from "./lib/media-migration"

const apply = process.argv.includes("--apply")

async function main() {
  if (!isStrapiMediaConfigured()) {
    throw new Error(
      "Strapi media is not configured. Set the STRAPI_MEDIA_* variables first."
    )
  }

  const db = getDb()
  const rows = await db
    .select()
    .from(schema.media)
    .where(eq(schema.media.provider, "local"))

  const report = await runMediaMigration({
    rows,
    apply,
    dependencies: {
      readFile: readMediaFile,
      upload: uploadStrapiFile,
      updateAlt: updateStrapiAlt,
      upsert: upsertStrapiMedia,
      deleteStrapiFile,
    },
  })

  console.log(JSON.stringify(report, null, 2))
  if (report.failed.length > 0) {
    process.exitCode = 1
  }
}

main().catch((error: unknown) => {
  console.error(error)
  process.exitCode = 1
})
