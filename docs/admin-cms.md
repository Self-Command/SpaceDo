# SpaceDo Console CMS

The admin is a full Postgres-backed CMS transplanted from
`mehmetsahindev/mehmetsahin.dev` at commit
`d08a1c4215c625e9ba22ae83cdd1c4e572545e09`.

It is available at:

- Chinese: `/console`
- English: `/en/console`

Production sign-in uses Better Auth and GitHub OAuth. There is no local JSON
admin or production auth bypass.

## Requirements

- Node.js 22+
- pnpm 9+
- Postgres 17
- A GitHub OAuth App

## Local Database

```bash
docker compose -f compose.dev.yaml up -d
```

The local database is exposed at `localhost:5433`.

## Environment

Add the following to `.env.local`:

```dotenv
DATABASE_URL=postgres://postgres:postgres@localhost:5433/spacedo
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=<openssl rand -base64 32>

GITHUB_CLIENT_ID=<github-oauth-app-client-id>
GITHUB_CLIENT_SECRET=<github-oauth-app-client-secret>
ADMIN_GITHUB_USERNAME=<comma-separated-github-logins>

UPLOADS_DIR=./uploads
```

Create the GitHub OAuth App at:

<https://github.com/settings/developers>

Use this callback URL:

```text
http://localhost:3000/api/auth/callback/github
```

Generate the auth secret with:

```bash
openssl rand -base64 32
```

## Database Setup

```bash
pnpm db:migrate
pnpm db:seed
pnpm db:verify
```

The seed is idempotent and uses the current SpaceDo profile, social links,
experience, projects, tech stack, bookmarks and blog content. It does not import
the source author's personal content.

## Development

```bash
pnpm dev
```

Open `/console` for Chinese or `/en/console` for English.

For local development without a GitHub OAuth App, set
`ADMIN_DEV_LOGIN=true`, restart the server, then open:

```text
http://localhost:3000/api/console/dev-login
```

This route is unavailable in production.

The admin is also covered by the local smoke test:

```bash
pnpm build
pnpm start
pnpm smoke:admin
```

`smoke:admin` requires `DATABASE_URL`, `BETTER_AUTH_SECRET`, and a running server.

## Storage And Content

- Media files are stored under `UPLOADS_DIR` and served from `/media/<key>`.
- Media metadata and usage tracking are stored in Postgres.
- Public pages read through `src/features/content/public-content.tsx`.
- Without `DATABASE_URL`, public pages use the existing read-only static
  fallback.
- Admin routes are locale-aware, noindex, and excluded from the public sitemap,
  RSS and llms output.

## Content Model

The canonical tables are:

`profile`, `site_settings`, `social_link`, `experience`,
`experience_position`, `education`, `project`, `tech_category`, `tech_item`,
`bookmark_category`, `bookmark`, `post`, `post_translation`, `seo_page`,
`media`, `media_usage` and the Better Auth tables.

The admin supports:

- profile and social links
- experience and positions
- education
- projects
- tech stack
- bookmarks
- blog with a Plate Markdown editor, slash commands and the assistant-ui AI panel
- media library
- page text/SEO
- home section settings
- testimonials, timeline, sponsors, craft, and registry metadata
- resume content and section visibility
- OpenPanel, WakaTime, and GitHub contribution integration settings
- chat/copilot model, prompt, feature and rate-limit configuration
- navigation, footer, feature flags, numbers, recognition and advanced site configuration
- server-side AI provider endpoint/model configuration with encrypted API keys
- custom Blocks / Components in addition to code-backed registry entries

## Image Presentation

`/console/site-config` exposes a scene-based image fit registry. Each scene can
use `cover`, `contain`, `fill`, `none`, or `scale-down` independently:

- blog list covers
- blog detail hero images
- Craft images and video frames
- Block previews
- Component previews
- avatars
- company and sponsor logos
- media-library thumbnails

The values are stored in `site_config.appearance.imageFit`, emitted as CSS
custom properties by the root layout, and consumed by reusable image renderers.
Administrators can therefore change presentation without editing components or
CSS.

## Registry Entries

Blocks and Components have two layers:

- Code-backed registry items remain the source of implementation and demos.
- Database-backed custom entries can be added from `/console/marketing` with a
  slug, localized title/description, category, preview image and demo/detail
  link. Custom entries require a valid link and appear in the same ordered
  public lists as code-backed items.

## Content And Integration Settings

The console also exposes system-level content controls:

- `/console/resume`: resume copy, localized skills, section visibility, and
  enablement; profile, experience, projects, and education still come from
  their existing CRUD pages.
- `/console/analytics`: OpenPanel credentials, WakaTime API key, analytics
  visibility, and top-page display.
- `/console/chat`: public Q&A enablement, OpenAI-compatible endpoint/key/model,
  custom system instructions, history/output limits, and rate limits.

These values are stored in `site_settings.content_config` and invalidate the
portfolio cache when saved.

## Plate Editor And AI Writing

All admin Markdown fields use one Plate editor:

- Blog body
- Profile About
- Experience and education descriptions
- Project descriptions

Content is still stored as Markdown. The editor uses Plate's official Markdown,
Slash and Autoformat kits. Custom MDX content should be checked before
publishing because the upstream editor is Markdown/MDX-aware rather than a
generic HTML editor.

The blog writing surface fills the remaining viewport height and uses a
sticky toolbar with an independently scrolling canvas and metadata sidebar.

AI writing uses the MIT-licensed `assistant-ui` runtime in a draggable,
resizable floating panel on desktop and a full-screen, safe-area-aware sheet on
mobile. The editor itself stays Plate; only the AI surface is replaced. The
assistant receives the current document and selection through a frontend tool,
streams responses, and can propose an edit with
`apply_editor_change`. Every proposed edit is shown as a preview and is only
written after the user confirms it. The panel also provides quick actions for
continue, polish, shorten, outline and translation.

The server route is `/api/ai/assistant`; it accepts the caller's
OpenAI-compatible endpoint/key/model or falls back to the encrypted AI Provider
stored in the console. No mock/faker output is used. Set the server fallback:

```dotenv
OPENROUTER_API_KEY=
EDITOR_MODEL_OVERRIDE=
```

Get a key at <https://openrouter.ai/keys>.

The editor's AI Settings dialog accepts a custom OpenAI-compatible
`Endpoint / Base URL` and API key. Saving the settings stores the browser
override locally and loads the provider's `/models` response into the model
picker; a blank key keeps using the encrypted server configuration.

The assistant can read the full document and selection, continue or rewrite
content, polish, shorten, expand, change tone, fix grammar, translate, and
produce outlines. It must call the editor tools and cannot silently mutate the
document.
