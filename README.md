# SpaceDo

Personal site of **BY9700** — a pixel-first portfolio, writing space and playground for things built with code and AI agents.

Live: https://www.spacedo.org

- Brand: `SpaceDo`
- Author: `BY9700`
- Stack: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui, Motion, MDX

## What is in here

- **Pixel identity**: a 5×7 pixel wordmark for the header, an animated handwriting signature in the footer, and a matching icon / avatar / OG set
- **Portfolio**: profile header, contact card, GitHub contributions, stack, experience, projects
- **Content**: MDX blog, per-page Markdown mirrors, `llms.txt` for agents, RSS, sitemap, vCard
- **Extras**: command palette (`⌘K`), light/dark themes, PWA manifest, OpenGraph image routes

## Getting started

```bash
pnpm install
cp .env.example .env.local   # set NEXT_PUBLIC_APP_URL
pnpm dev
```

The site runs at the URL in `NEXT_PUBLIC_APP_URL` (locally `http://localhost:3000`).

Optional integrations (analytics, ads, Discord feedback, Cloudflare R2 uploads) stay off while their env vars are empty; the footer shows `Off` / `Local` until they are configured.

## Make it yours

| What | Where |
| --- | --- |
| Brand name | `src/config/brand.ts` |
| Name, bio, avatar, contact | `src/features/portfolio/data/user.ts` |
| Social links | `src/features/portfolio/data/social-links.ts` |
| Stack | `src/features/portfolio/data/tech-stack.tsx` |
| Experience / projects / education | `src/features/portfolio/data/` |
| Section switches | `src/config/features.ts` |
| Site metadata | `src/config/site.ts` |

Sections whose data is empty are not rendered.

## Commands

```bash
pnpm dev            # development
pnpm build          # production build (registry + build info + next build)
pnpm check-types    # tsc --noEmit
pnpm lint           # eslint
pnpm test:run       # vitest
pnpm registry:build # rebuild the shadcn registry (needs Bun)
```

## Credits

The codebase started from [chanhdai.com](https://github.com/ncdai/chanhdai.com) by Nguyen Chanh Dai, MIT licensed. All personal content, branding and visual assets have been replaced; the original author's name, wordmark and likeness remain his under his [trademark policy](./TRADEMARK.md).

## License

[MIT](./LICENSE)
