import type { MediaFolderItem } from "../types"

export const ALL_MEDIA = "all"
export const UNFILED_MEDIA = "__unfiled__"

export function getFolderBranchIds(
  folders: MediaFolderItem[],
  folderId: string
) {
  const ids = new Set([folderId])
  let changed = true

  while (changed) {
    changed = false
    for (const folder of folders) {
      if (folder.parentId && ids.has(folder.parentId) && !ids.has(folder.id)) {
        ids.add(folder.id)
        changed = true
      }
    }
  }

  return ids
}
