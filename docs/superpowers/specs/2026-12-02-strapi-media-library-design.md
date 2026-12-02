# Strapi Media Library Integration Design

**Status:** Approved by the user on 2026-12-02

## Intent

Replace the site's upload and asset-management workflow with the Strapi 5
Media Library while preserving every existing media reference, public URL, and
delete-protection guarantee.

The current media table uses UUIDs from blog posts, profiles, projects,
testimonials, timelines, sponsors, bookmarks, Registry entries, Markdown, and
site SEO. Replacing those foreign keys would be a high-risk migration. Strapi
will therefore become the asset-management system, while the existing media
table remains the site's reference index and usage ledger.

## Goals

- Run Strapi 5.64 at `https://media.spacedo.org`.
- Use Strapi's native media library for folders, search, bulk actions,
  metadata, crop/focal editing, and advanced file management.
- Upload every new site media file through Strapi.
- Keep existing `media.id` UUID references and `media_usage` checks unchanged.
- Keep public media URLs stable through `/media/<key>`.
- Prevent deletion of referenced files from either the site console or Strapi.
- Migrate all existing local media without breaking public pages.
- Build and deploy Strapi through GitHub Actions, never on the server.

## Non-goals

- Sharing the site's `/console` authentication with Strapi Admin. Strapi uses
  its own administrator login.
- Replacing all media UUID foreign keys with Strapi IDs.
- Rebuilding Strapi's folder or bulk-operation UI inside the site console.
- Moving existing public media to a third-party SaaS.

## Anti-goals

- Two independent media stores that are not synchronized.
- A Strapi delete path that can bypass `media_usage`.
- A deployment that requires building Strapi on the production server.
- A migration that rewrites business foreign keys or public article content.

## Current Constraints

- The production server has Node 22, PostgreSQL 18, Nginx, and systemd.
- Disk availability is approximately 5.1 GB, so Docker image/cache growth is
  undesirable.
- The `media.spacedo.org` certificate exists; its Nginx site is not configured.
- Only three local media files currently need migration.
- The existing `media` UUID is referenced across many tables.
- Every public media URL currently uses `/media/<key>`.
- The server must only receive CI-built artifacts.

## Approaches Considered

### A. Strapi Admin plus local mirror (chosen)

Strapi owns binary storage and advanced management. The existing `media` table
stores a mirror row for each Strapi asset, including provider metadata. Existing
UUID references and usage tracking stay in place. `/media/<key>` redirects to
the Strapi public URL for mirrored assets.

This reuses Strapi's strongest feature, its Media Library UI, while limiting the
blast radius in the existing application.

### B. Custom site UI calling Strapi APIs

This would preserve one login but require rebuilding folders, bulk actions,
filters, upload progress, and folder management. Strapi's folder mutations are
Admin API operations, not normal Content API operations. This adds the most code
and loses most of the reason to choose Strapi.

### C. Replace all media foreign keys with Strapi IDs

This creates a single source of truth, but requires migrating more than ten
tables, Markdown URL parsing, admin forms, and usage tracking. The risk and
rollback cost are not justified.

## Chosen Architecture

### Services

- `spacedo.service`: existing Next.js application on `127.0.0.1:3400`.
- `strapi.service`: Strapi 5.64 on `127.0.0.1:1337`.
- PostgreSQL database `strapi_media` with role `strapi_media`.
- Nginx terminates TLS for `media.spacedo.org`.

### Files and releases

```text
/var/www/strapi/
  current -> releases/<sha>
  releases/<sha>/
  shared/uploads/

/etc/strapi/strapi.env
```

Strapi's `public/uploads` is a symlink to the shared uploads directory so release
switches do not lose files.

### Media mirror fields

The `media` table gains:

```text
provider       text not null default 'local'
externalId     text nullable
externalUrl    text nullable
folderId       text nullable
folderPath     text nullable
```

Add a unique index on `(provider, externalId)` where both are present.

`externalId` stores the Strapi 5 `documentId`, not the numeric database id.
The numeric id is treated as an internal Strapi detail because it can change
across restores and environment transfers.

Existing rows stay local until migrated. A local row continues to read from
disk. A Strapi row redirects `/media/<key>` to its validated Strapi URL. The
original local file is retained after migration, so the route can fall back to
disk when Strapi is disabled, misconfigured, or temporarily unavailable.

### Data flows

1. Upload from the site console:
   - Authenticate the site admin.
   - Upload the file to Strapi with the server API token.
   - Upsert the mirror row by `(provider, documentId)`.
   - Return the existing `MediaItem` shape to the browser.
2. Upload from Strapi Admin:
   - Strapi lifecycle hook sends the new file metadata to the site's internal
     synchronization endpoint.
   - The site upserts one mirror row keyed by `(provider, documentId)`.
   - The asset becomes selectable in the existing picker.
3. Delete from the site console:
   - Check `media_usage`.
   - Reject when referenced.
   - Delete the Strapi file, then delete the mirror row.
4. Delete from Strapi Admin:
   - A Strapi Upload service wrapper calls the site's internal guard before
     invoking the original `remove()` implementation. A content-type
     `beforeDelete` lifecycle is too late because Strapi may remove the binary
     before running it.
   - The site rejects the operation when `media_usage` is non-empty.
   - `afterDelete` removes the mirror row only after Strapi deletion succeeds.
5. Folder changes:
   - Strapi exposes a custom internal reconciliation endpoint that returns the
     authoritative file, folder, and alt metadata.
   - The site refreshes folder metadata when opening the media console and
     through the sync endpoint. Bulk moves are not assumed to emit file
     lifecycle events.
   - Only a successful response from this authoritative endpoint may prune
     missing mirror rows. The general Content API fallback is upsert-only.
6. Alt text:
   - Editing alt text from the site updates Strapi first and then the mirror.
   - Editing alt text in Strapi synchronizes back through the same idempotent
     upsert endpoint.

### Internal synchronization security

- Strapi calls the site over `127.0.0.1:3400`.
- Requests require `STRAPI_MEDIA_INTERNAL_SECRET` in a dedicated header.
- The guard uses fail-closed behavior: if the site cannot confirm safety, the
  Strapi delete is rejected.
- The site service uses a Strapi API token stored only on the server.
- `/media/<key>` redirects only to the configured Strapi public origin.
- Internal Strapi routes are mounted under a dedicated API namespace and reject
  requests without the internal synchronization secret.

### Console behavior

- Keep upload, search, select, alt text, usage display, and delete protection.
- Add folder filtering using mirrored folder metadata.
- Add an "Open full media library" link to
  `STRAPI_MEDIA_PUBLIC_URL/admin`.
- Advanced folder creation, bulk move, bulk delete, crop, and focal-point
  editing stay in Strapi Admin.

### Migration

For each existing local media row:

1. Read the file from `UPLOADS_DIR`.
2. Upload it to Strapi with matching filename, alt text, and a migration marker
   containing the existing media UUID.
3. Upsert the existing row by its UUID and Strapi `documentId`.
4. If the local update fails, delete the just-uploaded Strapi file so a retry
   cannot create an orphan.
5. Verify `/media/<key>` resolves through the new provider.

The original UUID, key, and all business references remain unchanged.

### Build and deployment

- Strapi lives in `strapi/` and uses npm with a committed lockfile.
- A dedicated GitHub Actions workflow builds with Node 22.
- The workflow packages the Strapi runtime, uploads it to a new release
  directory, switches `current`, and restarts `strapi.service`.
- A previous release is retained for rollback.
- The site's existing deploy workflow remains independent.
- A preflight job starts Strapi against an empty PostgreSQL 18 database before
  the first production release. If Strapi rejects PostgreSQL 18, the plan stops
  and switches to a PostgreSQL 17 container instead of changing the site DB.
- DNS and certificate matching for `media.spacedo.org` are checked before the
  first deploy.

### Rollback

- Set `STRAPI_MEDIA_ENABLED=false` to keep using local uploads.
- Existing mirrored rows retain their original key and UUID.
- A provider-aware URL route can serve local fallback files while Strapi is
  unavailable.
- Every mirror write is idempotent by Strapi `documentId`; a retry updates the
  existing row instead of creating a second asset record.
- Strapi release rollback switches `current` to the previous release and does
  not alter the site database.

## Acceptance Criteria

- Strapi Admin is reachable over HTTPS and can create folders and upload files.
- An upload from `/console/media` appears in Strapi and in the site picker.
- A file uploaded from Strapi Admin becomes selectable in the site picker.
- Existing media references render without content changes.
- A referenced file cannot be deleted from either interface.
- An unreferenced file can be deleted from either interface.
- The three existing local media files migrate without broken URLs.
- Site deployment, Strapi deployment, rollback, and health checks are automated.
