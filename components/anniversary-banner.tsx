"use client";

import { useState, useSyncExternalStore } from "react";
import { Cancel01Icon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import { BrandName } from "@/components/brand-name";
import { Button } from "@/components/ui/button";
import { ANNIVERSARY_SHARE_DATA, isAnniversaryBannerActive } from "@/lib/anniversary";
import { shareOrCopyLink } from "@/lib/web-share";
import { trackZarazEvent, ZARAZ_EVENTS } from "@/lib/zaraz";

const DISMISSED_STORAGE_KEY = "anniversary-banner-dismissed";

/** Shown on the button when there is no native share sheet. */
const SHARE_STATUS_LABELS = {
  copied: "Link copied",
  failed: "Could not copy the link",
} as const;

/** Floats above the Today button so showing it after hydration shifts no content. */
export function AnniversaryBanner() {
  const [isDismissed, setIsDismissed] = useState(false);
  const [shareStatus, setShareStatus] = useState<"copied" | "failed" | null>(null);
  const isEligible = useSyncExternalStore(subscribeToNothing, getIsEligible, () => false);

  if (!isEligible || isDismissed) return null;

  function handleDismiss() {
    setIsDismissed(true);
    try {
      localStorage.setItem(DISMISSED_STORAGE_KEY, "1");
    } catch {
      // storage blocked: stays dismissed until reload
    }
  }

  async function handleShare() {
    const result = await shareOrCopyLink(ANNIVERSARY_SHARE_DATA);
    if (result === "aborted") return;
    if (result !== "shared") setShareStatus(result);
    if (result !== "failed") trackZarazEvent(ZARAZ_EVENTS.anniversaryShare, { method: result });
  }

  return (
    <aside
      aria-label="1 year anniversary"
      className="fixed inset-x-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom,0px))] z-30 mx-auto max-w-sm rounded-xl border border-border bg-card p-4 text-card-foreground shadow-lg"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold">
            <BrandName /> turns 1 🎉
          </p>
          <p className="text-sm text-muted-foreground">Thanks for planning your breaks with us.</p>
        </div>
        <Button variant="ghost" size="icon-sm" aria-label="Dismiss" onClick={handleDismiss}>
          <HugeiconsIcon icon={Cancel01Icon} strokeWidth={2} />
        </Button>
      </div>
      <Button size="sm" className="mt-3 w-full" onClick={handleShare}>
        <span aria-live="polite">{shareStatus ? SHARE_STATUS_LABELS[shareStatus] : "Share"}</span>
      </Button>
    </aside>
  );
}

function subscribeToNothing() {
  return () => {};
}

function getIsEligible(): boolean {
  try {
    if (localStorage.getItem(DISMISSED_STORAGE_KEY) === "1") return false;
  } catch {
    // storage blocked: fall through to the date check
  }
  return isAnniversaryBannerActive(window.location.hostname);
}
