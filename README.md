# Your Name

A pixel-perfect dev portfolio and shadcn registry. Forked from
[chanhdai.com](https://github.com/ncdai/chanhdai.com) and stripped down to a
skeleton: the original author's writing, work history, testimonials, sponsors,
and brand assets are gone. Fill the data files below with your own.

## Stack

- Next.js 16 (App Router)
- React 19
- Tailwind CSS v4
- shadcn/ui
- MDX, Vitest, pnpm, Bun (build scripts), Vercel

## Getting started

```bash
pnpm install
cp .env.example .env.local   # then fill in NEXT_PUBLIC_APP_URL
pnpm dev
```

The optional integrations (analytics, ads, Discord feedback, Cloudflare R2
uploads) stay off while their env vars are empty.

## Make it yours

| What                  | Where                                          |
| --------------------- | ---------------------------------------------- |
| Name, bio, avatar, OG | `src/features/portfolio/data/user.ts`          |
| Social links          | `src/features/portfolio/data/social-links.ts`  |
| Work history          | `src/features/portfolio/data/experiences.tsx`  |
| Education             | `src/features/portfolio/data/education.ts`     |
| Projects              | `src/features/portfolio/data/projects.tsx`     |
| Tech stack            | `src/features/portfolio/data/tech-stack.tsx`   |
| Testimonials          | `src/features/portfolio/data/testimonials.tsx` |
| Blog posts            | `src/features/doc/content/blog/`               |
| Site metadata         | `src/config/site.ts`                           |

Sections whose data is empty are not rendered, so the home page stays clean
until you add content. Component docs live in
`src/features/doc/content/components/` and are unrelated to the portfolio data.

## Registry

The site also serves a shadcn registry. After editing registry items, rebuild
the generated output:

```bash
pnpm registry:build      # needs Bun
pnpm registry:validate
```

## License

Code and writing are MIT licensed. The original author's name, wordmark, and
likeness remain his under his [trademark policy](./TRADEMARK.md) — do not
publish them as your own brand.
