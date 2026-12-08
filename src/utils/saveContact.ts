import { CARD_URL, brand, files, fullAddress, person } from "../config/card.ts";

/**
 * Save Contact routing.
 *
 * A web page cannot call a guaranteed "add contact" API, so each platform gets the
 * mechanism its browser actually supports:
 *
 * - Android browsers (Chrome, Samsung Internet, Edge, Firefox): an `intent:` URL with
 *   ContactsContract.Intents.Insert extras opens the system "Create contact" screen,
 *   prefilled. If no contacts app handles it, the browser follows
 *   `S.browser_fallback_url` to the .vcf file.
 * - Android in-app WebViews (WhatsApp, Instagram, etc., UA contains "; wv)") usually
 *   block `intent:` links, so they get the .vcf directly.
 * - iPhone / iPad: plain navigation to the .vcf, served as `text/vcard` inline
 *   (see vercel.json). Safari opens the Contacts preview with "Create New Contact".
 *   A `download` attribute would save to Files instead, so it is deliberately omitted.
 * - Desktop: the .vcf is downloaded with a proper filename and opens in the system
 *   contacts app (Outlook, Apple Contacts, Windows People).
 */

export type Platform = "android" | "android-webview" | "ios" | "desktop";

export function detectPlatform(ua: string = navigator.userAgent, maxTouch = navigator.maxTouchPoints ?? 0): Platform {
  if (/Android/i.test(ua)) return /; wv\)/.test(ua) ? "android-webview" : "android";
  // iPadOS 13+ reports a desktop Mac UA; touch support tells them apart.
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && maxTouch > 1)) return "ios";
  return "desktop";
}

/** Phone.TYPE_MOBILE = 2, Email.TYPE_WORK = 2, StructuredPostal.TYPE_WORK = 2 */
export function buildAndroidInsertIntent(): string {
  const vcfAbsolute = CARD_URL + files.vcf;
  const extras: [string, string][] = [
    ["S.name", person.fullName],
    ["S.company", person.company],
    ["S.job_title", person.title],
    ["S.phone", person.phone],
    ["i.phone_type", "2"],
    ["S.email", person.email],
    ["i.email_type", "2"],
    ["S.postal", `${person.company}\n${fullAddress}`],
    ["i.postal_type", "2"],
    // The Insert intent has no plain-string website extra; the URL goes in notes.
    ["S.notes", `${brand.name} · ${brand.website}`],
    ["S.browser_fallback_url", vcfAbsolute],
  ];
  const parts = extras.map(([k, v]) => `${k}=${encodeURIComponent(v)}`);
  return (
    "intent:#Intent;action=android.intent.action.INSERT;" +
    "type=vnd.android.cursor.dir/raw_contact;" +
    parts.join(";") +
    ";end"
  );
}

export type SaveContactLink = { href: string; download?: string };

export function getSaveContactLink(platform: Platform = detectPlatform()): SaveContactLink {
  switch (platform) {
    case "android":
      return { href: buildAndroidInsertIntent() };
    case "desktop":
      return { href: files.vcf, download: "Gajanan-HS-Factoryx.vcf" };
    default:
      return { href: files.vcf };
  }
}
