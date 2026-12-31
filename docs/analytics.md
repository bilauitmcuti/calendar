# Analytics

## Cloudflare Zaraz + Google Analytics 4

Analytics uses **GA4** (`G-D94Q17TQ22`) delivered through **Cloudflare Zaraz** on the edge — no `gtag.js` in the app bundle. Zaraz auto-injects on proxied `bilauitmcuti.com` traffic.

```
Browser → Zaraz (Cloudflare edge) → Google Analytics 4
```

### Dashboard setup (one-time)

1. Cloudflare dashboard → **Tag setup** (Zaraz) for zone `bilauitmcuti.com`.
2. **Third-party tools** → Add **Google Analytics 4** → Measurement ID `G-D94Q17TQ22` (see `GA_MEASUREMENT_ID` in [`lib/zaraz.ts`](../lib/zaraz.ts)).
3. On the GA4 tool, enable automatic actions:
   - **Pageviews** — first page load (and `Pageview` events from [`components/zaraz-page-view.tsx`](../components/zaraz-page-view.tsx) on Next.js client navigations).
   - **Events** — forwards all `zaraz.track()` calls (including custom events below) to GA4.
4. **Settings** → leave **Single Page Application support** **off** (the app sends virtual pageviews via `ZarazPageView` instead, to avoid double-counting).
5. Publish Zaraz config. Verify with [Debug mode](https://developers.cloudflare.com/zaraz/web-api/debug-mode/) on production.

### Custom events (app → Zaraz → GA4)

Client code uses [`lib/zaraz.ts`](../lib/zaraz.ts) (`trackZarazEvent`, `ZARAZ_EVENTS`). Events are no-ops when Zaraz is absent (local `pnpm dev` without Cloudflare proxy).

| `ZARAZ_EVENTS` key | GA4 event name | When |
|---------------------|----------------|------|
| `pageview` | `Pageview` | Next.js client route change |
| `engagementPromptShown` | `engagement_prompt_shown` | Engagement prompt opens |
| `engagementRating` | `engagement_rating` | Star rating submitted |
| `engagementShare` | `engagement_share` | Share/copy link from prompt |
| `engagementFeedbackClick` | `engagement_feedback_click` | User taps “Send feedback” in prompt |
| `anniversaryShare` | `anniversary_share` | Share button on the 1-year banner (`method`: shared, copied) |
| `selectProgram` | `select_program` | User selects a program |
| `selectSession` | `select_session` | User toggles a session |
| `viewCalendarDate` | `view_calendar_date` | User opens a calendar day (drawer) |
| `navigateCalendarDay` | `navigate_calendar_day` | User moves to prev/next day in drawer |
| `changeViewMode` | `change_view_mode` | User switches grid ↔ list |
| `goToToday` | `go_to_today` | User taps the floating Today button (scroll to current date) |
| `toggleCalendarFilter` | `toggle_calendar_filter` | User toggles an activity filter |
| `openSettings` | `open_settings` | User opens settings popover |
| `openChat` | `open_chat` | User taps Chat |
| `openDownload` | `open_download` | User opens Download (settings or PWA hint) |
| `openFeedback` | `open_feedback` | User opens Feedback (settings or engagement prompt) |
| `copyShareLink` | `copy_share_link` | User copies share link on Download page |

With **Events** automatic action enabled on the GA4 tool, these appear in GA4 without extra trigger configuration.

**Key events (GA4 Admin):** mark only real goals — `select_program`, `open_chat`, `open_download`, `copy_share_link`. Do not mark `view_calendar_date` (it inflates the key-event count) or `purchase` (never fired; archive it). `page_location` is set on the first load and sent with client `Pageview` events so landing pages are less often `(not set)`.

**GA4 / Search Console hygiene:** filter landing-page reports by hostname `bilauitmcuti.com` (or a separate stream) so `docs.` and `app.` are not mixed into this site. Add a GA4 annotation on the day each SEO change ships.

**GA4 custom dimensions** (Admin → Custom definitions): register event-scoped dimensions for `program`, `program_group`, `calendar_session_id`, `calendar_session_ids`, `date`, `view`, `filter_key`, `source`, `action`, `from`, `to`, `direction`, `path` so Explorations can report top programs, sessions, and dates. Do not use `session_id` — GA4 reserves that name.
