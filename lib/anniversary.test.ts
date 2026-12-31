import { describe, expect, it } from "vitest";
import { isAnniversaryBannerActive } from "@/lib/anniversary";

describe("isAnniversaryBannerActive", () => {
  it("follows the Malaysia date window on production", () => {
    const isActive = (iso: string) => isAnniversaryBannerActive("bilauitmcuti.com", new Date(iso));

    expect(isActive("2027-01-25T23:59:00+08:00")).toBe(false);
    expect(isActive("2027-01-26T00:00:00+08:00")).toBe(true);
    expect(isActive("2027-02-28T23:59:00+08:00")).toBe(true);
    expect(isActive("2027-03-01T00:00:00+08:00")).toBe(false);
  });

  it("always shows outside production", () => {
    expect(isAnniversaryBannerActive("localhost", new Date("2026-12-31"))).toBe(true);
  });
});
