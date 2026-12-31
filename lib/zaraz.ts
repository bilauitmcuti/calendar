/** Configure in Cloudflare dashboard → Zaraz → Google Analytics 4. */
export const GA_MEASUREMENT_ID = "G-D94Q17TQ22";

/**
 * Event names sent via zaraz.track() → GA4 (enable Events automatic action).
 * Calendar events (P0–P2): register params as GA4 custom dimensions — program,
 * program_group, calendar_session_id, calendar_session_ids, date, view, filter_key,
 * source, action,
 * from, to, direction, path.
 */
export const ZARAZ_EVENTS = {
  pageview: "Pageview",
  engagementPromptShown: "engagement_prompt_shown",
  engagementRating: "engagement_rating",
  engagementShare: "engagement_share",
  engagementFeedbackClick: "engagement_feedback_click",
  anniversaryShare: "anniversary_share",
  selectProgram: "select_program",
  selectSession: "select_session",
  viewCalendarDate: "view_calendar_date",
  navigateCalendarDay: "navigate_calendar_day",
  changeViewMode: "change_view_mode",
  toggleCalendarFilter: "toggle_calendar_filter",
  openSettings: "open_settings",
  openChat: "open_chat",
  openDownload: "open_download",
  openFeedback: "open_feedback",
  copyShareLink: "copy_share_link",
  goToToday: "go_to_today",
} as const;

type ZarazEventName = (typeof ZARAZ_EVENTS)[keyof typeof ZARAZ_EVENTS];
type ZarazEventValue = string | number | boolean | null | undefined;
type ZarazEventProperties = Record<string, ZarazEventValue>;

function getZaraz(): ZarazClient | undefined {
  if (typeof window === "undefined") return undefined;
  return window.zaraz;
}

export function isZarazAvailable(): boolean {
  return typeof getZaraz()?.track === "function";
}

export function trackZarazEvent(
  eventName: ZarazEventName | (string & {}),
  properties?: ZarazEventProperties
): void {
  const zaraz = getZaraz();
  if (!zaraz?.track) return;

  const payload = properties
    ? Object.fromEntries(
        Object.entries(properties).filter(([, value]) => value !== undefined)
      )
    : undefined;

  void zaraz.track(eventName, payload);
}

function pageLocationFromPath(path: string): string {
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const origin =
    typeof window !== "undefined" && window.location?.origin
      ? window.location.origin
      : "https://bilauitmcuti.com";
  return `${origin}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Gives GA4 a page_location so landing pages are not `(not set)` after client navigations. */
export function setZarazPageLocation(path: string): void {
  const zaraz = getZaraz();
  if (!zaraz?.set) return;
  void zaraz.set("page_location", pageLocationFromPath(path));
}

/**
 * Virtual pageview for Next.js client navigations.
 * The first HTML load stays on Zaraz automatic Pageviews (do not double-count).
 */
export function trackZarazPageView(path: string): void {
  const pageLocation = pageLocationFromPath(path);
  setZarazPageLocation(path);
  trackZarazEvent(ZARAZ_EVENTS.pageview, { path, page_location: pageLocation });
}
