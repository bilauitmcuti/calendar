# Bila UiTM Cuti calendar

The calendar site at `bilauitmcuti.com`. Next.js 16 on **Cloudflare Pages** through `@cloudflare/next-on-pages`, not OpenNext. Package manager is pnpm.

The chat assistant is a separate app at `/chat`. This repo only links to it and has no chat UI, chat API or Workers AI.

## Commands

| Command | Purpose |
|---------|---------|
| `pnpm dev` | Dev server. Run `npx wrangler login` if edge-preview auth fails |
| `pnpm lint` / `pnpm typecheck` / `pnpm test` | ESLint, TypeScript, Vitest |
| `pnpm build` | `next build` only |
| `pnpm build:pages` | Cloudflare Pages bundle in `.vercel/output/` |
| `pnpm preview` | Build for Pages and serve it locally |

CI runs install, lint, typecheck, test, then `build:pages`.

If `pnpm dev` says `Unable to acquire lock at .next/dev/lock`, check port 3000 for another `next dev`. Delete the lock only when nothing is listening there.

## Environment

- `TURNSTILE_SECRET_KEY` and `NEXT_PUBLIC_TURNSTILE_SITE_KEY`: required in production for feedback. Set the site key in the Pages **build** environment, or set `TURNSTILE_SITE_KEY` at runtime (served by `/api/turnstile/config`).
- `DISCORD_WEBHOOK_RATE_FEEDBACK`: optional, server only.
- `CALENDAR_API_BASE`: optional, server only. Defaults to `https://api.bilauitmcuti.com`.

Never expose the last two as `NEXT_PUBLIC_*`. The browser calls `/api/v1/meta` and `/api/v1/calendar` on the same origin, and the server proxies them. CSP `connect-src` doesn't allow the upstream host.

## Cloudflare Pages rules

- Every API route and dynamic page exports `const runtime = 'edge'`. `node scripts/add-edge-runtime.mjs` restores missing ones.
- Don't add `account_id` to `wrangler.jsonc`. Pages rejects it at deploy. For `Authentication error [code: 10000]` in local dev, run `npx wrangler login` again.
- Don't set `package.json` `build` to `next-on-pages`: it recurses.
- Don't set `assetPrefix` or add `/calendar-static` rules. Assets are served from `/_next/static` only.
- `public/sw.js` must not intercept `/_next/static/`.
- `middleware.ts` triggers a "use proxy" deprecation warning in Next.js 16. It doesn't block anything.

## Shared zone

Other Workers (internship portal, chat, docs) share `bilauitmcuti.com`.

- This app owns apex `/robots.txt` and `/sitemap.xml` (`app/robots.ts`, `app/sitemap.ts`).
- No other Worker may route `bilauitmcuti.com/_next/*`, `/robots.txt` or `/sitemap.xml`.

If production looks unstyled or serves the wrong robots file while `*.pages.dev` is fine, it's a zone route or cache problem, not a React bug. Follow [`docs/cloudflare.md`](docs/cloudflare.md) before you change app code.

## More

- [`docs/cloudflare.md`](docs/cloudflare.md): Pages settings, production incident steps, firewall and cache rules
- [`docs/analytics.md`](docs/analytics.md): Zaraz, GA4 events and custom dimensions. Event names live in `lib/zaraz.ts`: when you add one, update that doc too

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
