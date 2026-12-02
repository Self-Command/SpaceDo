# Third-Party Notices

## Swarm Cursors

The Swarm concept, motion design, and original Swarm experience are by
[Joel Califa](https://joelcalifa.com):
<https://califa.github.io/swarm-site/>.

The local integration is adapted from
[harshit403-pixel/reveal-cursors](https://github.com/harshit403-pixel/reveal-cursors).
That repository states that large parts of its animation engine are adapted
from Joel Califa's unlicensed Swarm site.

License status is pending. Private testing is permitted by the upstream
project's instructions, but public or commercial use requires Joel Califa's
permission. The engine file retains its original credit header.

## Upstream Fork Adaptations

The following MIT-licensed forks were used as implementation references.
Their personal content, credentials, images, and resumes were not copied.

- `ayazmirza54/ayazmirza-monochrome` — site-wide sound toggle and link-click
  sound, resume entry, OG presentation ideas.
- `dnachavez/dnachavez.dev` — security headers, delivery hardening, grounded
  chat architecture, prompt sanitization and citation handling.
- `05August/augustt` — WakaTime data ranges and coding statistics layout.
- `mehmetsahindev/mehmetsahin.dev` at commit
  `d08a1c4215c625e9ba22ae83cdd1c4e572545e09` — complete Drizzle/Postgres CMS,
  Better Auth GitHub admin, media library, normalized content tables, Plate
  blog editor, page text/SEO and settings.

## Plate Editor

The admin rich-text editor uses the MIT-licensed
[Plate](https://platejs.org) editor and its official registry components.

- Source: `https://github.com/udecode/plate`
- Release used: `v53.5.2`
- Commit: `7e03dbf6a3998ab752372edcaaf17f2cecdcbbc7`
- Included packages: Plate core, SlashCommand, Autoformat, Markdown,
  Media, Table, Suggestion, Comments and the official editor registry kits.

Only import paths, the project's Markdown persistence, admin authentication,
locale copy and form integration are adapted.

## assistant-ui

The AI writing panel uses the MIT-licensed
[assistant-ui](https://github.com/assistant-ui/assistant-ui) React registry
components and runtime.

- Source: `https://github.com/assistant-ui/assistant-ui`
- Included packages: `@assistant-ui/react`, `@assistant-ui/ai-sdk`,
  `@assistant-ui/react-markdown`
- The editor remains Plate. assistant-ui supplies the chat surface, streaming
  state, tool-call rendering and approval flow.

## Registry Code Editor And Sandbox

- `@uiw/react-codemirror` and `@codemirror/lang-javascript` (MIT) provide the
  TypeScript/TSX editor.
- `@babel/standalone` (MIT) compiles custom TSX in the browser before it is
  executed inside a sandboxed iframe.
- `@tailwindcss/browser` and `esbuild` generate the local preview runtime.
  Custom code never receives same-origin access to the console.
