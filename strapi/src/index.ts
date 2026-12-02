import type { Core } from '@strapi/strapi';

import { loadSyncedFile, notifySite } from './utils/media-sync';

type UploadLifecycleEvent = {
  result?: {
    id?: number;
    documentId?: string;
  };
};

async function syncLifecycleFile(
  strapi: Core.Strapi,
  action: 'upsert' | 'delete',
  event: UploadLifecycleEvent
) {
  const documentId = event.result?.documentId;
  if (!documentId) return;

  try {
    if (action === 'delete') {
      await notifySite('delete', { documentId });
      return;
    }

    const file = await loadSyncedFile(strapi, documentId);
    await notifySite('upsert', file);
  } catch (error) {
    strapi.log.warn(
      `[media-sync] ${action} failed for ${documentId}: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
}

export default {
  /**
   * An asynchronous register function that runs before
   * your application is initialized.
   *
   * This gives you an opportunity to extend code.
   */
  register() {},

  /**
   * An asynchronous bootstrap function that runs before
   * your application gets started.
   *
   * This gives you an opportunity to set up your data model,
   * run jobs, or perform some special logic.
   */
  bootstrap({ strapi }: { strapi: Core.Strapi }) {
    strapi.db.lifecycles.subscribe({
      models: ['plugin::upload.file'],
      afterCreate(event) {
        void syncLifecycleFile(strapi, 'upsert', event);
      },
      afterUpdate(event) {
        void syncLifecycleFile(strapi, 'upsert', event);
      },
      afterDelete(event) {
        void syncLifecycleFile(strapi, 'delete', event);
      },
    });
  },
};
