export type MediaFolderRelation = {
  id: string
  name: string
  parentId: string | null
}

/** Returns true when assigning `parentId` would make the folder its own ancestor. */
export function wouldCreateFolderCycle(
  folders: MediaFolderRelation[],
  folderId: string,
  parentId: string | null
) {
  if (!parentId) return false
  if (parentId === folderId) return true

  const byId = new Map(folders.map((folder) => [folder.id, folder]))
  const seen = new Set<string>()
  let currentId: string | null = parentId

  while (currentId && !seen.has(currentId)) {
    if (currentId === folderId) return true
    seen.add(currentId)
    currentId = byId.get(currentId)?.parentId ?? null
  }

  return false
}

/** Human-readable folder path, e.g. `Blog / Covers`. */
export function getMediaFolderPath(
  folders: MediaFolderRelation[],
  folderId: string
) {
  const byId = new Map(folders.map((folder) => [folder.id, folder]))
  const names: string[] = []
  const seen = new Set<string>()
  let currentId: string | null = folderId

  while (currentId && !seen.has(currentId)) {
    const folder = byId.get(currentId)
    if (!folder) break
    seen.add(currentId)
    names.unshift(folder.name)
    currentId = folder.parentId
  }

  return names.join(" / ")
}
