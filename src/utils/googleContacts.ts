import { person } from "../config/card.ts";

/**
 * Google Contacts "new contact" link.
 *
 * Not an official or documented Google API. Verified in a signed-in desktop Chrome on
 * 2026-12-08: contacts.google.com/new prefills ONLY these four parameters:
 *   givenname, familyname, phone, email
 * Tried and ignored: company, org, organization, organisation, companyname, org_name,
 * jobtitle, jobTitle, job_title, title, position, notes, note, comment, description,
 * website, url, homepage, web, site, address, address1, street, postal, city.
 * Company, title, website and address therefore cannot be prefilled this way.
 * The page only opens a form; the visitor must press Save. Signed-out visitors are sent
 * to Google sign-in first.
 */
export const GOOGLE_CONTACTS_NEW = "https://contacts.google.com/new";

export function buildGoogleContactsUrl(): string {
  const params: [string, string][] = [
    ["givenname", person.givenName],
    ["familyname", person.familyName],
    ["phone", person.phone],
    ["email", person.email],
  ];
  return GOOGLE_CONTACTS_NEW + "?" + params.map(([k, v]) => `${k}=${encodeURIComponent(v)}`).join("&");
}

export type Platform = "android" | "ios" | "desktop";

export function detectPlatform(ua: string = navigator.userAgent, maxTouch = navigator.maxTouchPoints ?? 0): Platform {
  if (/Android/i.test(ua)) return "android";
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/.test(ua) && maxTouch > 1)) return "ios";
  return "desktop";
}
