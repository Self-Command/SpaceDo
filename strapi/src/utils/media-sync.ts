import { timingSafeEqual } from 'node:crypto';
import type { Core } from '@strapi/strapi';

type SyncAction = 'upsert' | 'delete';

export const STRAPI_MEDIA_INTERNAL_HEADER = 'x-spacedo-media-bridge';

export type SyncedMediaFile = {
  documentId: string;
  id: number;
  name: string;
  url: string;
  mime: string;
  size: number;
  width: number | null;
  height: number | null;
  alternativeText: string;
  hash: string;
  ext: string | null;
  folderId: string | null;
  folderPath: string | null;
};

type UploadFileRow = {
  id: number;
  documentId: string;
  name: string;
  url: string;
  mime: string;
  size: number | string;
  width: number | null;
  height: number | null;
  alternativeText: string | null;
  hash: string;
  ext: string | null;
  folderPath: string | null;
  folder?: {
    id: number;
    documentId?: string | null;
  } | null;
};

type UploadFolderRow = {
  id: number;
  name: string;
  parent?: UploadFolderRow | null;
};

function getSiteUrl() {
  return (process.env.STRAPI_MEDIA_SITE_URL || 'http://127.0.0.1:3400').replace(/\/+$/, '');
}

function getInternalSecret() {
  return process.env.STRAPI_MEDIA_INTERNAL_SECRET?.trim() || '';
}

function secretMatches(actual: string) {
  const expected = getInternalSecret();
  if (!expected || !actual) return false;

  const expectedBuffer = Buffer.from(expected);
  const actualBuffer = Buffer.from(actual);
  return (
    expectedBuffer.length === actualBuffer.length &&
    timingSafeEqual(expectedBuffer, actualBuffer)
  );
}

export function assertInternalSecret(actual: string) {
  if (!secretMatches(actual)) {
    throw new Error('Unauthorized');
  }
}

function buildFolderPaths(folders: UploadFolderRow[]) {
  const byId = new Map(folders.map((folder) => [folder.id, folder]));

  return new Map(
    folders.map((folder) => {
      const names: string[] = [];
      const seen = new Set<number>();
      let current: UploadFolderRow | null | undefined = folder;

      while (current && !seen.has(current.id)) {
        seen.add(current.id);
        names.unshift(current.name);
        current = current.parent?.id ? byId.get(current.parent.id) : null;
      }

      return [folder.id, `/${names.join('/')}`];
    })
  );
}

async function getFolderPaths(strapi: Core.Strapi) {
  const folders = (await strapi.db.query('plugin::upload.folder').findMany({
    populate: { parent: true },
  })) as UploadFolderRow[];

  return buildFolderPaths(folders);
}

function toSyncedFile(
  file: UploadFileRow,
  folderPaths: Map<number, string>
): SyncedMediaFile {
  const folderId = file.folder?.documentId || (file.folder ? String(file.folder.id) : null);
  return {
    documentId: file.documentId,
    id: file.id,
    name: file.name,
    url: file.url,
    mime: file.mime,
    size: Number(file.size),
    width: file.width,
    height: file.height,
    alternativeText: file.alternativeText ?? '',
    hash: file.hash,
    ext: file.ext,
    folderId,
    folderPath:
      (file.folder?.id ? folderPaths.get(file.folder.id) : null) || file.folderPath || null,
  };
}

export async function loadSyncedFile(
  strapi: Core.Strapi,
  documentId: string
): Promise<SyncedMediaFile> {
  const [file, folderPaths] = await Promise.all([
    strapi.db.query('plugin::upload.file').findOne({
      where: { documentId },
      populate: { folder: true },
    }) as Promise<UploadFileRow | null>,
    getFolderPaths(strapi),
  ]);

  if (!file) {
    throw new Error(`Strapi media file not found: ${documentId}`);
  }

  return toSyncedFile(file, folderPaths);
}

async function callSite(path: string, body: unknown) {
  const secret = getInternalSecret();
  if (!secret) {
    throw new Error('STRAPI_MEDIA_INTERNAL_SECRET is not configured');
  }

  const response = await fetch(`${getSiteUrl()}${path}`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      [STRAPI_MEDIA_INTERNAL_HEADER]: secret,
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(8_000),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    throw new Error(
      `Media sync request failed (${response.status})${detail ? `: ${detail}` : ''}`
    );
  }
}

export async function guardSiteDelete(documentId: string) {
  await callSite('/api/internal/media/strapi/guard-delete', { documentId });
}

export async function notifySite(
  action: SyncAction,
  file: Pick<SyncedMediaFile, 'documentId'> & Partial<SyncedMediaFile>
) {
  await callSite('/api/internal/media/strapi/sync', {
    action,
    file,
  });
}

export async function listSyncedFiles(strapi: Core.Strapi) {
  const [files, folderPaths] = await Promise.all([
    strapi.db.query('plugin::upload.file').findMany({
      populate: { folder: true },
    }) as Promise<UploadFileRow[]>,
    getFolderPaths(strapi),
  ]);

  return files.map((file) => toSyncedFile(file, folderPaths));
}
