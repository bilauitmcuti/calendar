import { getTodayISO } from "@/lib/malaysia-dates";

export const ANNIVERSARY_SHARE_DATA = {
  title: "Bila UiTM Cuti",
  text: "Bila UiTM Cuti is 1 year old 🎉 UiTM semester breaks, exams and important dates, all in one place.",
  url: "https://bilauitmcuti.com",
} as const;

/** Malaysia calendar dates, both inclusive. Production shows the banner only in this window. */
const ANNIVERSARY_START = "2027-01-26";
const ANNIVERSARY_END = "2027-02-28";

/** Preview deploys and localhost always show it, so it can be checked before the date. */
export function isAnniversaryBannerActive(hostname: string, now: Date = new Date()): boolean {
  if (hostname.replace(/^www\./, "") !== "bilauitmcuti.com") return true;

  const today = getTodayISO(now);
  return today >= ANNIVERSARY_START && today <= ANNIVERSARY_END;
}
