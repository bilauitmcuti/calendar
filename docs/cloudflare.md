# Cloudflare setup and production incidents

## Cloudflare Pages deployment

Dashboard settings (must match):

| Setting | Value |
|---------|--------|
| Build command | `npx @cloudflare/next-on-pages@1` or `pnpm run build:pages` |
| Build output directory | `.vercel/output/static` |
| `NODE_VERSION` | `20` (or ≥18) |

**Functions compatibility:** In Pages project **Settings → Functions**, enable **`nodejs_compat`** for production and preview; compatibility date ≥ `2022-11-30`.

All dynamic routes must export `export const runtime = 'edge'`. Restore with `node scripts/add-edge-runtime.mjs` if missing.

`wrangler.jsonc` sets `pages_build_output_dir` for Pages + local `wrangler pages dev`. See `.cursor/rules/cloudflare-pages-deploy.mdc`.

**Do not add `account_id` to `wrangler.jsonc`.** Pages rejects it at deploy (`Configuration file for Pages projects does not support "account_id"`). The Pages project already belongs to one Cloudflare account. Local `pnpm dev` / `setupDevPlatform` needs `npx wrangler login` when OAuth is stale (`Authentication error [code: 10000]`) — re-login fixes that; hardcoding `account_id` does not and must not be committed.

## Production CSS / JS broken (recurring — custom domain only)

**Symptom:** `bilauitmcuti.com` looks unstyled (SEO `sr-only` blocks and program links visible as a bullet list; calendar days stack vertically) and/or console shows MIME errors like `Refused to execute script... MIME type ('text/plain')` / stylesheets refused. **Preview (`*.pages.dev`) is fine.** Hard refresh may show SSR content but clicks still fail if JS is blocked.

This keeps coming back when zone config steals or caches bad `/_next/static` responses. Treat it as an **edge/config** issue first, not a React layout bug.

### Root causes (check in this order)

1. **Zone Workers route on `/_next/*` (most common)**  
   A route such as `bilauitmcuti.com/_next/*` → another Worker (e.g. `find-my-internship`) intercepts Next chunks meant for this Pages app. The Worker returns HTML/`text/plain` instead of real CSS/JS. With `X-Content-Type-Options: nosniff` ([`lib/security-headers.mjs`](../lib/security-headers.mjs) / [`public/_headers`](../public/_headers)), the browser refuses the assets → CSS broken + dead JS.  
   **Fix:** Workers → zone `bilauitmcuti.com` → **Triggers / Routes** — **delete** any `bilauitmcuti.com/_next/*` (or `/_next/static/*`) route. Keep internship on `app.bilauitmcuti.com/*` and path routes (`/internship*`, `/post*`, …) only — **never** apex `/_next/*`.

2. **Stale edge cache of 404 / wrong body (Cache Rules)**  
   Zone rules below cache `/_next/static/` for **1 year** and `.js`/other extensions for **7 days**. If a chunk is requested before the new deployment is live on the custom domain, Cloudflare can cache a **404 `text/plain`** (or wrong Worker body) as if it were the asset. Preview never hits these zone rules the same way.  
   **Fix:** Caching → **Purge Cache** for `bilauitmcuti.com` (everything, or at least `/_next/static/*`). After purge, confirm chunks return **200** + `Content-Type: text/css` / `application/javascript`.

3. **Do not “fix” with `assetPrefix: '/calendar-static'`**  
   That only hid the Workers-route conflict and broke when HTML pointed at `/calendar-static/_next/...` without a matching rewrite. Serve assets from **`/_next/static` only** — no `assetPrefix`, no `/calendar-static` in [`next.config.mjs`](../next.config.mjs) or [`public/_headers`](../public/_headers).

4. **Service worker**  
   [`public/sw.js`](../public/sw.js) must **not** intercept `/_next/static/` (bypass so the edge MIME type wins). After a bad cache episode, users may need one hard refresh or to unregister the SW.

### Quick diagnose

```text
# HTML should reference /_next/static/... (not /calendar-static/...)
curl -sI "https://bilauitmcuti.com/_next/static/chunks/<hash>.css"
# Expect: 200, content-type: text/css

curl -sI "https://bilauitmcuti.com/_next/static/chunks/<hash>.js"
# Expect: 200, content-type: application/javascript (or equivalent)

# Compare the same URLs on the current production deploy host (*.bilauitmcuti.pages.dev).
# If pages.dev is OK and apex is not → Workers route or zone cache on bilauitmcuti.com.
```

Dashboard: **Workers → Routes** (no apex `/_next/*`) and **Caching → Cache Rules** (rules below only; no `/calendar-static`).

## Production robots.txt / sitemap overwritten (custom domain only)

**Symptom:** `https://bilauitmcuti.com/robots.txt` contains `Disallow: /` (only `/internship`, `/post`, and `/llm.txt` allowed) and `https://bilauitmcuti.com/sitemap.xml` lists internship URLs only. Preview (`*.pages.dev`) still shows this app’s `Allow: /` robots file and the calendar sitemap. Google then drops indexed calendar pages.

**Cause:** A zone Workers route sends `bilauitmcuti.com/robots.txt` and/or `bilauitmcuti.com/sitemap.xml` to the find-my-internship Worker. That Worker’s public robots file disallows the whole site.

**Fix:** Workers → zone `bilauitmcuti.com` → **Triggers / Routes** — delete `bilauitmcuti.com/robots.txt` and `bilauitmcuti.com/sitemap.xml`. Keep internship content routes (`/internship*`, `/post*`, …) only. This calendar app is the single source for apex `/robots.txt` and `/sitemap.xml` ([`app/robots.ts`](../app/robots.ts), [`app/sitemap.ts`](../app/sitemap.ts)). Do not add those two routes back on the internship Worker. After the route change, purge cache for those two URLs and confirm they match `*.pages.dev`.

## Cloudflare WAF (zone, Free plan)

Configure in the dashboard for zone `bilauitmcuti.com`. Docs: [Deploy managed ruleset](https://developers.cloudflare.com/waf/managed-rules/deploy-zone-dashboard/), [Managed rules availability](https://developers.cloudflare.com/waf/managed-rules/).

1. **Security → WAF → Managed rules** — deploy **Cloudflare Free Managed Ruleset**.
2. **Security → WAF → Custom rules** — block Next.js middleware bypass ([CVE-2025-29927](https://developers.cloudflare.com/changelog/product/workers/7/)):
   - Expression: `http.request.headers["x-middleware-subrequest"] exists`
   - Action: **Block**

Turnstile remains in place for feedback.

## Cloudflare Cache Rules (zone)

Docs: [Cache Rules settings](https://developers.cloudflare.com/cache/how-to/cache-rules/settings/). Existing [`public/_headers`](../public/_headers) sets `/_next/static/*` to 1 year immutable; zone rules reinforce and extend caching. Do **not** add rules or `_headers` entries for `/calendar-static/` — that prefix is not used.

**Warning:** Long TTL on `/_next/static/` means a bad response (404 `text/plain`, or a body from a mistaken Workers route) can stick on **production only** and look like “CSS/JS randomly broken after deploy.” See **Production CSS / JS broken** above — purge before debugging app code.

Create in **Caching → Cache Rules** (order matters — most specific first):

| # | Name | Expression | Action |
|---|------|------------|--------|
| 1 | `bypass_dynamic` | `(http.request.uri.path starts_with "/api/")` | **Bypass cache** |
| 2 | `cache_next_static` | `(http.request.uri.path starts_with "/_next/static/")` | Eligible for cache, edge TTL **override 1 year** |
| 3 | `cache_public_assets` | `(http.request.uri.path.extension in {"ico" "png" "webp" "json" "js" "woff" "woff2"})` | Eligible for cache, edge TTL **7 days** |
| 4 | `cache_sw_short` | `(http.request.uri.path eq "/sw.js")` | Eligible for cache, edge TTL **5 minutes** |

After a deploy that changes static asset hashes, or after removing a bad Workers route, **Purge Cache** for `bilauitmcuti.com` (or at least `/_next/static/*`) so the custom domain does not keep stale edge responses that preview (`*.pages.dev`) never saw.
