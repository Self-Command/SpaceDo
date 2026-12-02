import type { Core } from '@strapi/strapi';
import type { Context } from 'koa';

import {
  assertInternalSecret,
  listSyncedFiles,
  loadSyncedFile,
  STRAPI_MEDIA_INTERNAL_HEADER,
} from '../../../utils/media-sync';

function requireSecret(ctx: Context) {
  try {
    assertInternalSecret(ctx.get(STRAPI_MEDIA_INTERNAL_HEADER));
  } catch {
    ctx.throw(401, 'Unauthorized');
  }
}

export default ({ strapi }: { strapi: Core.Strapi }) => ({
  async health(ctx: Context) {
    ctx.body = {
      ok: true,
      service: 'strapi-media',
    };
  },

  async files(ctx: Context) {
    requireSecret(ctx);
    ctx.body = {
      files: await listSyncedFiles(strapi),
    };
  },

  async updateFile(ctx: Context) {
    requireSecret(ctx);

    const body = ctx.request.body as { alternativeText?: unknown };
    if (typeof body.alternativeText !== 'string') {
      ctx.throw(400, 'alternativeText must be a string');
    }

    const documentId = ctx.params.documentId;
    const file = await strapi.db.query('plugin::upload.file').findOne({
      where: { documentId },
      select: ['id'],
    });
    if (!file) {
      ctx.throw(404, 'Media file not found');
    }

    await strapi.plugin('upload').service('upload').updateFileInfo(file.id, {
      alternativeText: body.alternativeText,
    });

    ctx.body = {
      file: await loadSyncedFile(strapi, documentId),
    };
  },
});
