# SpaceDo Media Service

Strapi 5 powers the full media library for SpaceDo. The Next.js site keeps a
provider-aware mirror in its own `media` table so existing UUID references and
usage protection continue to work.

## Endpoints

- Admin: `https://media.spacedo.org/admin`
- Health: `https://media.spacedo.org/api/media-sync/health`
- Authoritative file list: `GET /api/media-sync/files`
- Alt text update: `PATCH /api/media-sync/files/:documentId`

The file list and alt update routes require the internal bridge secret. The
site's server-only media client uses that secret; browser clients never receive
it.

## Lifecycle

- `afterCreate` and `afterUpdate` synchronize files into the site mirror.
- The upload service wrapper calls the site delete guard before deleting a
  binary. If the site cannot confirm the file is unused, deletion is rejected.
- `afterDelete` removes the site mirror after Strapi deletion succeeds.

## Local commands

```bash
npm ci
npm run build
npm run test:guard
npm run start
```

Use `.env.example` as the configuration reference. Production values live in
`/etc/strapi/strapi.env` and are loaded by `strapi.service`.

## Deployment

`.github/workflows/deploy-strapi.yml` runs a PostgreSQL 18 compatibility
preflight, builds the release with Node 22, publishes it to
`/var/www/strapi/releases`, switches the `current` symlink, and rolls back to
the previous release when the health check fails.
