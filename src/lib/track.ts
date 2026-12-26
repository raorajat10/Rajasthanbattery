// Google Ads click tracking. Every helper is fire-and-forget: it never blocks the link and does nothing if gtag is missing.
export const ADS_ID = "AW-10796927637";
const CALL_CONVERSION = `${ADS_ID}/V-J7CKztn8AZEJWVsJwo`;

type Gtag = (command: "event", name: string, params?: Record<string, string>) => void;
const send: Gtag = (...args) => {
  try { (window as unknown as { gtag?: Gtag }).gtag?.(...args); } catch { /* tracking must never break a call */ }
};

/** Phone call click: a Google Ads conversion. */
export const trackCall = () => send("event", "conversion", { send_to: CALL_CONVERSION });
/** WhatsApp click: counted only, not a conversion. */
export const trackWhatsApp = () => send("event", "whatsapp_click");

/** Tracks a tel: or wa.me address and ignores everything else. Call it before any window.open() of a link. */
export function trackHref(href: string) {
  if (href.startsWith("tel:")) trackCall();
  else if (href.startsWith("https://wa.me/")) trackWhatsApp();
}
