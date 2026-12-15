import { track } from "@vercel/analytics";

/**
 * Safe wrapper around Vercel Analytics custom events.
 * Swallows runtime errors (e.g., content blockers) and only passes primitive values.
 */
export function trackEvent(name, properties = {}) {
  try {
    const cleanProps = {};
    for (const [key, value] of Object.entries(properties)) {
      if (
        typeof value === "string" ||
        typeof value === "number" ||
        typeof value === "boolean" ||
        value === null
      ) {
        cleanProps[key] = value;
      }
    }
    if (Object.keys(cleanProps).length > 0) {
      track(name, cleanProps);
    } else {
      track(name);
    }
  } catch {
    // Ignore analytics errors (blocked scripts, unsupported environments)
  }
}

/**
 * Captures UTM parameters once per browser session (e.g. ?utm_source=linkedin&utm_campaign=sde).
 * Does not collect personal identity data.
 */
export function trackCampaignLanding() {
  if (typeof window === "undefined") return;
  try {
    const params = new URLSearchParams(window.location.search);
    const utmSource = params.get("utm_source");
    if (!utmSource) return;

    const sessionKey = `utm_logged_${window.location.search}`;
    if (sessionStorage.getItem(sessionKey)) return;
    sessionStorage.setItem(sessionKey, "1");

    // Max 2 properties per event to fit Vercel Pro custom-event limits
    const campaign = params.get("utm_campaign") || params.get("utm_medium");
    trackEvent("campaign_landing", {
      utm_source: utmSource.slice(0, 64),
      utm_campaign: campaign ? campaign.slice(0, 64) : "direct",
    });
  } catch {
    // Ignore storage/URL errors
  }
}
