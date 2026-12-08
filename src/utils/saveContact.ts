import { files, person } from "../config/card.ts";
import { buildVCard } from "./vcard.ts";

/**
 * Save Contact.
 *
 * Browsers expose no API that opens the native "Add contact" screen, so this uses the
 * closest supported mechanisms, in order:
 *
 * 1. Web Share API Level 2 with the vCard as a file, when `navigator.canShare({ files })`
 *    accepts it. This opens the OS share sheet with the contact attached (Safari on
 *    iOS/iPadOS/macOS accepts .vcf files). Called synchronously from the click so the
 *    user gesture is preserved.
 * 2. Otherwise (e.g. Chrome on Android, whose Web Share file allow-list does not include
 *    .vcf), open the hosted vCard. It is served as `text/vcard` inline (vercel.json):
 *    iOS browsers show the Contacts preview; Android saves it and offers "Open", which
 *    launches the contacts app's import screen with the fields filled.
 * 3. Desktop: download the .vcf so it opens in Outlook / Apple Contacts / People.
 *
 * Note: Android `intent:` URLs were tried earlier and removed. Chrome adds
 * CATEGORY_BROWSABLE to intent links, and the system "Insert contact" activity is not
 * browsable, so Chrome fell through to the fallback download.
 */

export const SHARE_FILENAME = "Gajanan-HS-Canares-Factoryx.vcf";

export type Platform = "android" | "ios" | "desktop";

export function detectPlatform(ua: string = navigator.userAgent, maxTouch = navigator.maxTouchPoints ?? 0): Platform {
  if (/Android/i.test(ua)) return "android";
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && maxTouch > 1)) return "ios";
  return "desktop";
}

export function makeVCardFile(): File {
  return new File([buildVCard()], SHARE_FILENAME, { type: "text/vcard" });
}

/** True when the browser will accept the vCard in navigator.share({ files }). */
export function canShareVCard(file: File = makeVCardFile()): boolean {
  try {
    return typeof navigator.share === "function" &&
      typeof navigator.canShare === "function" &&
      navigator.canShare({ files: [file] });
  } catch {
    return false;
  }
}

export type SaveResult = "shared" | "cancelled" | "opened" | "downloaded";

function openHostedVCard() {
  window.location.assign(files.vcf);
}

function downloadVCard() {
  const a = document.createElement("a");
  a.href = files.vcf;
  a.download = SHARE_FILENAME;
  document.body.appendChild(a);
  a.click();
  a.remove();
}

function fallback(platform: Platform): SaveResult {
  if (platform === "desktop") {
    downloadVCard();
    return "downloaded";
  }
  openHostedVCard();
  return "opened";
}

/** Must be called directly from a click handler. */
export async function saveContact(platform: Platform = detectPlatform()): Promise<SaveResult> {
  const file = makeVCardFile();
  if (canShareVCard(file)) {
    try {
      await navigator.share({ files: [file], title: `${person.fullName} – ${person.company}` });
      return "shared";
    } catch (err) {
      const name = (err as DOMException)?.name;
      if (name === "AbortError") return "cancelled";
      // NotAllowedError / DataError / TypeError: fall through to the hosted file.
    }
  }
  return fallback(platform);
}
