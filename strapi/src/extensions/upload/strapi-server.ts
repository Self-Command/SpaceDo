import type { Core } from '@strapi/strapi';

import { guardSiteDelete } from '../../utils/media-sync';

type UploadService = {
  remove: (file: UploadFile) => Promise<unknown>;
  [key: string]: unknown;
};

type UploadFile = {
  id: number;
  documentId?: string | null;
  [key: string]: unknown;
};

type UploadPlugin = {
  services: {
    upload: (params: { strapi: Core.Strapi }) => UploadService;
    [key: string]: unknown;
  };
  [key: string]: unknown;
};

export default (plugin: UploadPlugin) => {
  const createUploadService = plugin.services.upload;

  plugin.services.upload = ({ strapi }) => {
    const service = createUploadService({ strapi });
    const remove = service.remove.bind(service);

    return {
      ...service,
      async remove(file: UploadFile) {
        const stored =
          !file.documentId && file.id
            ? await strapi.db
                .query('plugin::upload.file')
                .findOne({ where: { id: file.id }, select: ['documentId'] })
            : null;
        const documentId =
          file.documentId || (stored as { documentId?: string } | null)?.documentId;
        if (!documentId) {
          throw new Error(`Cannot resolve Strapi documentId for file ${file.id}`);
        }
        await guardSiteDelete(documentId);
        return remove(file);
      },
    };
  };

  return plugin;
};
