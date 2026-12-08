import { address, brand, person } from "../config/card.ts";

/** Escape text values per RFC 2426 (vCard 3.0). */
const esc = (v: string) =>
  v.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");

/** Build a vCard 3.0 string with CRLF line endings. */
export function buildVCard(): string {
  const lines = [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:${esc(person.familyName)};${esc(person.givenName)};;;`,
    `FN:${esc(person.fullName)}`,
    `ORG:${esc(person.company)}`,
    `TITLE:${esc(person.title)}`,
    `TEL;TYPE=CELL,VOICE:${person.phone}`,
    `EMAIL;TYPE=INTERNET,WORK:${person.email}`,
    `URL:${brand.website}`,
    `ADR;TYPE=WORK:;;${esc(address.street)};${esc(address.city)};${esc(address.region)};${esc(address.postalCode)};${esc(address.country)}`,
    "END:VCARD",
  ];
  return lines.join("\r\n") + "\r\n";
}
