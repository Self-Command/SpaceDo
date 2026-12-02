# Strapi Media Library Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use
> superpowers:subagent-driven-development or superpowers:executing-plans to
> implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for
> tracking.

**Goal:** Add Strapi 5 as the site's media manager while preserving existing
media UUID references, stable public URLs, and delete protection.

**Architecture:** Strapi runs as a separate systemd service backed by its own
PostgreSQL database. The site keeps a provider-aware mirror of each Strapi file,
so existing foreign keys and usage checks remain unchanged. Strapi lifecycle
hooks synchronize assets and block deletion of referenced files.

**Tech Stack:** Strapi 5.64, Node 22, PostgreSQL, Nginx, systemd, Next.js 16,
Drizzle, GitHub Actions.

**Spec:**
`docs/superpowers/specs/2026-12-02-strapi-media-library-design.md`

## Global Constraints

- Use npm inside `strapi/`; do not add Strapi dependencies to the root pnpm app.
- All production builds run in GitHub Actions.
- Keep existing `media.id`, `media.key`, and all UUID foreign keys unchanged.
- Never expose Strapi server tokens to the browser.
- Delete operations are fail-closed when the site guard cannot be reached.
- Preserve local-provider behavior when Strapi is disabled or misconfigured.
- Use the existing `media.spacedo.org` certificate and Nginx/systemd stack.

## Review Focus

- A file referenced by a post is deleted from Strapi Admin.
- Strapi is offline while a user uploads or opens a mirrored asset.
- A Strapi URL points outside the configured public origin.
- The site guard is unreachable during a Strapi delete.
- An interrupted migration leaves a row neither fully local nor fully Strapi.

---

### Task 1: Add provider-aware media schema

**Files:**
- Modify: `src/db/schema/media.ts`
- Create: `drizzle/0013_strapi_media.sql`
- Modify: `src/features/media/types.ts`
- Test: `src/features/media/lib/provider.test.ts`

**Interfaces:**
- Produces: `MediaProvider = "local" | "strapi"`.
- Produces: `MediaItem.provider`, `externalId`, `externalUrl`, `folderId`,
  `folderPath` nullable fields.
- Produces: `resolveMediaProvider(row)` returning `"local"` for legacy rows.

- [ ] Write tests for legacy rows defaulting to local, Strapi rows retaining
  external metadata, and `documentId` as the external identity.
- [ ] Run the tests and confirm they fail.
- [ ] Add nullable mirror columns, default `provider = 'local'`, and the unique
  `(provider, external_id)` index.
- [ ] Update serializers and types without changing existing required fields.
- [ ] Run the focused tests and typecheck.
- [ ] Commit the schema foundation.

### Task 2: Add the server-side Strapi client

**Files:**
- Create: `src/features/media/lib/strapi.ts`
- Test: `src/features/media/lib/strapi.test.ts`
- Modify: `src/lib/env.ts`

**Interfaces:**
- Produces: `isStrapiMediaConfigured(): boolean`.
- Produces: `uploadStrapiFile(file: File, folderId?: string): Promise<StrapiFile>`.
- Produces: `deleteStrapiFile(id: string): Promise<void>`.
- Produces: `resolveStrapiAssetUrl(file: StrapiFile): string`.
- Produces: `assertAllowedStrapiUrl(url: string): string`.

- [ ] Write tests for configuration fallback, URL origin validation, upload
  success, and non-2xx responses.
- [ ] Run the tests and confirm they fail.
- [ ] Implement fetch calls with `STRAPI_MEDIA_URL`,
  `STRAPI_MEDIA_API_TOKEN`, and `STRAPI_MEDIA_PUBLIC_URL`.
- [ ] Bound timeouts and return typed errors.
- [ ] Run tests and lint.
- [ ] Commit the client.

### Task 3: Make upload, list, delete, and media URLs provider-aware

**Files:**
- Modify: `src/features/media/data/media.ts`
- Modify: `src/app/media/[key]/route.ts`
- Test: `src/features/media/data/media.test.ts`
- Test: `src/app/media/media-route.test.ts`

**Interfaces:**
- Consumes: Task 1 schema and Task 2 client.
- Produces: upload to Strapi when configured, otherwise local upload.
- Produces: `/media/<key>` local file streaming or validated 302 redirect.

- [ ] Write tests for Strapi upload mirror creation, local fallback, invalid
  external URLs, and deletion blocked by usage.
- [ ] Run the tests and confirm they fail.
- [ ] Change `createMedia` to select the provider and persist external metadata.
- [ ] Change `deleteMedia` to check usage first and then delete from the correct
  provider.
- [ ] Change the route to redirect only to the allowed Strapi origin.
- [ ] Run focused tests, typecheck, and lint.
- [ ] Commit the provider integration.

### Task 4: Add internal synchronization APIs

**Files:**
- Create: `src/app/api/internal/media/strapi/guard-delete/route.ts`
- Create: `src/app/api/internal/media/strapi/sync/route.ts`
- Create: `src/features/media/lib/internal-auth.ts`
- Test: `src/features/media/lib/internal-auth.test.ts`
- Test: `src/app/api/internal/media/strapi/route.test.ts`

**Interfaces:**
- Produces: `POST guard-delete` with `{ externalId }`; 409 when referenced.
- Produces: `POST sync` with `{ action, file }` for create/update/delete and
  idempotent upsert by `(provider, documentId)`.
- Produces: `POST reconcile` or equivalent internal Strapi route for
  authoritative folder/alt metadata.
- Produces: constant-time verification of `STRAPI_MEDIA_INTERNAL_SECRET`.

- [ ] Write unauthorized, guard-allow, guard-reject, duplicate create, update,
  delete, and folder/alt reconciliation tests.
- [ ] Run the tests and confirm they fail.
- [ ] Implement secret verification and mirror upsert/delete behavior.
- [ ] Ensure sync is idempotent when site upload and Strapi lifecycle callbacks
  race.
- [ ] Ensure guard failure is fail-closed.
- [ ] Run tests, typecheck, and lint.
- [ ] Commit the internal API.

### Task 5: Add the Strapi application and lifecycle hooks

**Files:**
- Create: `strapi/package.json`, `strapi/package-lock.json`,
  `strapi/config/*.ts`, `strapi/src/index.ts`
- Create: `strapi/src/extensions/upload/strapi-server.ts`
- Create: `strapi/src/api/media-sync/` custom internal API
- Create: `strapi/.env.example`

**Interfaces:**
- Consumes: Task 4 internal APIs.
- Produces: Strapi 5.64 app with PostgreSQL config.
- Produces: Upload service `remove()` wrapper that calls the site guard before
  deleting the binary.
- Produces: file lifecycle sync for create/update/delete.
- Produces: authoritative folder and alt reconciliation endpoint.

- [ ] Scaffold the minimal Strapi app with npm and the PostgreSQL dependency.
- [ ] Add tests or executable service checks for lifecycle payload mapping.
- [ ] Wrap the upload service `remove()` and test that a referenced file is
  rejected before any binary deletion.
- [ ] Implement file lifecycle sync using Strapi `documentId`.
- [ ] Implement the custom media-sync API for folders, alt text, and reconciliation.
- [ ] Add a `/_health` endpoint that checks Strapi readiness.
- [ ] Build the Strapi app locally, outside the root pnpm workspace.
- [ ] Commit the Strapi application.

### Task 6: Add folder filtering and the advanced-library entry

**Files:**
- Modify: `src/features/media/components/media-library.tsx`
- Modify: `src/features/media/components/media-picker.tsx`
- Modify: `src/features/media/components/media-browser.tsx`
- Modify: `src/i18n/messages/zh/admin.json`
- Modify: `src/i18n/messages/en/admin.json`
- Test: `src/features/media/components/media-filters.test.ts`

**Interfaces:**
- Consumes: mirrored `folderId` and `folderPath` from Task 1.
- Produces: folder filter and "Open full media library" link.

- [ ] Write tests for folder option derivation and filtering.
- [ ] Run the tests and confirm they fail.
- [ ] Add folder selection while preserving all existing filters and search.
- [ ] Add the Strapi Admin link without exposing credentials.
- [ ] Verify selected-file behavior in picker dialogs.
- [ ] Run tests, typecheck, and lint.
- [ ] Commit the console integration.

### Task 7: Add the local-to-Strapi migration

**Files:**
- Create: `src/scripts/migrate-media-to-strapi.mts`
- Test: `src/scripts/lib/migrate-media-to-strapi.test.ts`
- Modify: `package.json`

**Interfaces:**
- Consumes: Task 2 client and Task 1 schema.
- Produces: idempotent migration keyed by existing media UUID.
- Produces: dry-run output and a typed failure report.

- [ ] Write tests for dry-run, already-migrated, duplicate retry, upload, and
  partial-failure cleanup behavior.
- [ ] Run the tests and confirm they fail.
- [ ] Implement the migration with idempotent upserts, orphan cleanup on a
  failed local update, and resumability.
- [ ] Add `media:migrate-strapi`.
- [ ] Run the script in dry-run mode against the three production records.
- [ ] Commit the migration tool.

### Task 8: Add Strapi deployment assets

**Files:**
- Create: `.github/workflows/deploy-strapi.yml`
- Create: `deploy/strapi/strapi.service`
- Create: `deploy/strapi/media.spacedo.org.conf`
- Create: `deploy/strapi/strapi.env.example`
- Modify: `docs/admin-cms.md`

**Interfaces:**
- Produces: CI-built Strapi release deployment.
- Produces: systemd service, Nginx TLS reverse proxy, shared uploads, health
  verification, and previous-release rollback.

- [ ] Validate the workflow with actionlint if available and YAML parsing.
- [ ] Add a release layout with current and previous symlinks.
- [ ] Configure Nginx upload limits, forwarding headers, and static uploads.
- [ ] Document required GitHub secrets and server setup commands.
- [ ] Commit deployment assets.

### Task 9: Deploy and migrate in a controlled order

**Files:**
- No source edits.

**Interfaces:**
- Consumes: Tasks 1-8.

- [ ] Run the PostgreSQL 18 empty-database compatibility preflight.
- [ ] Verify DNS and TLS certificate matching for `media.spacedo.org`.
- [ ] Create PostgreSQL role/database and Strapi directories.
- [ ] Deploy the Strapi release through GitHub Actions.
- [ ] Create the Strapi administrator and API token.
- [ ] Configure site environment variables and deploy the site.
- [ ] Run the three-file migration.
- [ ] Verify local, Strapi, and URL behavior.
- [ ] Verify referenced deletion is rejected in both interfaces.
- [ ] Verify unreferenced deletion succeeds in both interfaces.
- [ ] Record current and previous release hashes for rollback.
