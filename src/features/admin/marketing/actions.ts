"use server"

import { revalidatePath } from "next/cache"
import { getDb } from "@/db"
import {
  craftItem,
  registryOverride,
  sponsor,
  testimonial,
  timelineMilestone,
} from "@/db/schema/marketing"
import { eq } from "drizzle-orm"
import { z } from "zod"

import {
  invalidResult,
  refreshPortfolio,
  type ActionResult,
} from "@/features/admin/lib/actions"
import { nextSortOrder, saveOrder } from "@/features/admin/lib/order"
import { requireAdmin } from "@/features/admin/lib/session"
import { getBlocks } from "@/features/blocks/data/blocks"
import { getComponentDocs } from "@/features/doc/data/documents"
import { clearMediaUsage, syncMediaUsage } from "@/features/media/data/media"

import {
  craftSchema,
  registryOverrideSchema,
  sponsorSchema,
  testimonialSchema,
  timelineSchema,
} from "./schema"

const PATH = "/console/marketing"
const uuid = z.uuid()

export async function saveTestimonialAction(
  id: string | null,
  input: unknown
): Promise<ActionResult> {
  await requireAdmin()
  const parsed = testimonialSchema.safeParse(input)
  if (!parsed.success) return invalidResult(parsed.error)

  const db = getDb()
  const values = parsed.data
  let rowId = id ? uuid.parse(id) : null

  if (rowId) {
    await db.update(testimonial).set(values).where(eq(testimonial.id, rowId))
  } else {
    const [row] = await db
      .insert(testimonial)
      .values({ ...values, sortOrder: await nextSortOrder(testimonial) })
      .returning({ id: testimonial.id })
    rowId = row.id
  }

  await syncMediaUsage(
    {
      entityType: "testimonial",
      entityId: rowId,
      label: values.authorName,
      href: PATH,
    },
    { avatar: { mediaId: values.avatarMediaId } }
  )
  refreshPortfolio(PATH)
  return { ok: true }
}

export async function deleteTestimonialAction(
  id: string
): Promise<ActionResult> {
  await requireAdmin()
  const rowId = uuid.parse(id)
  await getDb().delete(testimonial).where(eq(testimonial.id, rowId))
  await clearMediaUsage("testimonial", rowId)
  refreshPortfolio(PATH)
  return { ok: true }
}

export async function reorderTestimonialsAction(ids: string[]) {
  await requireAdmin()
  await saveOrder(testimonial, ids)
  refreshPortfolio(PATH)
  return { ok: true } as ActionResult
}

export async function saveTimelineAction(
  id: string | null,
  input: unknown
): Promise<ActionResult> {
  await requireAdmin()
  const parsed = timelineSchema.safeParse(input)
  if (!parsed.success) return invalidResult(parsed.error)

  const db = getDb()
  const values = parsed.data
  let rowId = id ? uuid.parse(id) : null

  if (rowId) {
    await db
      .update(timelineMilestone)
      .set(values)
      .where(eq(timelineMilestone.id, rowId))
  } else {
    const [row] = await db
      .insert(timelineMilestone)
      .values({ ...values, sortOrder: await nextSortOrder(timelineMilestone) })
      .returning({ id: timelineMilestone.id })
    rowId = row.id
  }

  await syncMediaUsage(
    {
      entityType: "timeline",
      entityId: rowId,
      label: String(values.year),
      href: PATH,
    },
    { image: { mediaId: values.imageMediaId } }
  )
  refreshPortfolio(PATH)
  return { ok: true }
}

export async function deleteTimelineAction(id: string): Promise<ActionResult> {
  await requireAdmin()
  const rowId = uuid.parse(id)
  await getDb().delete(timelineMilestone).where(eq(timelineMilestone.id, rowId))
  await clearMediaUsage("timeline", rowId)
  refreshPortfolio(PATH)
  return { ok: true }
}

export async function reorderTimelineAction(ids: string[]) {
  await requireAdmin()
  await saveOrder(timelineMilestone, ids)
  refreshPortfolio(PATH)
  return { ok: true } as ActionResult
}

export async function saveSponsorAction(
  id: string | null,
  input: unknown
): Promise<ActionResult> {
  await requireAdmin()
  const parsed = sponsorSchema.safeParse(input)
  if (!parsed.success) return invalidResult(parsed.error)

  const db = getDb()
  const values = parsed.data
  let rowId = id ? uuid.parse(id) : null

  if (rowId) {
    await db.update(sponsor).set(values).where(eq(sponsor.id, rowId))
  } else {
    const [row] = await db
      .insert(sponsor)
      .values({ ...values, sortOrder: await nextSortOrder(sponsor) })
      .returning({ id: sponsor.id })
    rowId = row.id
  }

  await syncMediaUsage(
    {
      entityType: "sponsor",
      entityId: rowId,
      label: values.name,
      href: PATH,
    },
    { logo: { mediaId: values.logoMediaId } }
  )
  refreshPortfolio(PATH)
  return { ok: true }
}

export async function deleteSponsorAction(id: string): Promise<ActionResult> {
  await requireAdmin()
  const rowId = uuid.parse(id)
  await getDb().delete(sponsor).where(eq(sponsor.id, rowId))
  await clearMediaUsage("sponsor", rowId)
  refreshPortfolio(PATH)
  return { ok: true }
}

export async function reorderSponsorsAction(ids: string[]) {
  await requireAdmin()
  await saveOrder(sponsor, ids)
  refreshPortfolio(PATH)
  return { ok: true } as ActionResult
}

export async function saveCraftAction(
  id: string | null,
  input: unknown
): Promise<ActionResult> {
  await requireAdmin()
  const parsed = craftSchema.safeParse(input)
  if (!parsed.success) return invalidResult(parsed.error)

  const db = getDb()
  const values = parsed.data
  const rowId = id ? uuid.parse(id) : null

  if (rowId) {
    await db.update(craftItem).set(values).where(eq(craftItem.id, rowId))
  } else {
    await db
      .insert(craftItem)
      .values({ ...values, sortOrder: await nextSortOrder(craftItem) })
  }

  refreshPortfolio(PATH)
  return { ok: true }
}

export async function deleteCraftAction(id: string): Promise<ActionResult> {
  await requireAdmin()
  await getDb()
    .delete(craftItem)
    .where(eq(craftItem.id, uuid.parse(id)))
  refreshPortfolio(PATH)
  return { ok: true }
}

export async function reorderCraftAction(ids: string[]) {
  await requireAdmin()
  await saveOrder(craftItem, ids)
  refreshPortfolio(PATH)
  return { ok: true } as ActionResult
}

export async function saveRegistryOverrideAction(
  id: string | null,
  input: unknown
): Promise<ActionResult> {
  await requireAdmin()
  const parsed = registryOverrideSchema.safeParse(input)
  if (!parsed.success) return invalidResult(parsed.error)

  const db = getDb()
  const values = parsed.data
  const isCodeItem =
    values.kind === "block"
      ? getBlocks().some((item) => item.name === values.name)
      : getComponentDocs(values.locale).some(
          (item) => item.slug === values.name
        )

  if (!isCodeItem) {
    if (!values.sourceCode.trim() && !values.href) {
      return {
        ok: false,
        error: "Custom registry items require component source code or an href",
      }
    }
    if (!/^[a-z0-9][a-z0-9-]*$/.test(values.name)) {
      return {
        ok: false,
        error:
          "Custom registry slugs use lowercase letters, numbers and dashes",
      }
    }
  }

  let rowId = id ? uuid.parse(id) : null

  if (rowId) {
    await db
      .update(registryOverride)
      .set(values)
      .where(eq(registryOverride.id, rowId))
  } else {
    const [row] = await db
      .insert(registryOverride)
      .values({ ...values, sortOrder: await nextSortOrder(registryOverride) })
      .returning({ id: registryOverride.id })
    rowId = row.id
  }

  await syncMediaUsage(
    {
      entityType: "registry",
      entityId: rowId,
      label: values.title || values.name,
      href: PATH,
    },
    { preview: { mediaId: values.previewMediaId } }
  )
  refreshPortfolio(PATH)
  revalidateRegistryPages()
  return { ok: true }
}

export async function deleteRegistryOverrideAction(
  id: string
): Promise<ActionResult> {
  await requireAdmin()
  const rowId = uuid.parse(id)
  await getDb().delete(registryOverride).where(eq(registryOverride.id, rowId))
  await clearMediaUsage("registry", rowId)
  refreshPortfolio(PATH)
  revalidateRegistryPages()
  return { ok: true }
}

export async function reorderRegistryOverridesAction(ids: string[]) {
  await requireAdmin()
  await saveOrder(registryOverride, ids)
  refreshPortfolio(PATH)
  revalidateRegistryPages()
  return { ok: true } as ActionResult
}

function revalidateRegistryPages() {
  for (const path of [
    "/",
    "/en",
    "/blocks",
    "/en/blocks",
    "/components",
    "/en/components",
  ]) {
    revalidatePath(path)
  }
}
