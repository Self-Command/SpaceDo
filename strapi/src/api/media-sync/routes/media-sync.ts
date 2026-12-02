export default {
  type: 'content-api',
  routes: [
    {
      method: 'GET',
      path: '/media-sync/health',
      handler: 'media-sync.health',
      config: {
        auth: false,
      },
    },
    {
      method: 'GET',
      path: '/media-sync/files',
      handler: 'media-sync.files',
      config: {
        auth: false,
      },
    },
    {
      method: 'PATCH',
      path: '/media-sync/files/:documentId',
      handler: 'media-sync.updateFile',
      config: {
        auth: false,
      },
    },
  ],
};
