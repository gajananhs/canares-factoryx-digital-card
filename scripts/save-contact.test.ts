import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { address, brand, files, person } from "../src/config/card.ts";
import { buildVCard } from "../src/utils/vcard.ts";
import { buildGoogleContactsUrl, detectPlatform } from "../src/utils/googleContacts.ts";

const root = new URL("../", import.meta.url);
const read = (p: string) => readFileSync(new URL(p, root), "utf8");

test("Google Contacts URL carries exactly the four supported fields, encoded", () => {
  const url = new URL(buildGoogleContactsUrl());
  assert.equal(url.origin + url.pathname, "https://contacts.google.com/new");
  assert.deepEqual([...url.searchParams.keys()], ["givenname", "familyname", "phone", "email"]);
  assert.equal(url.searchParams.get("givenname"), person.givenName);
  assert.equal(url.searchParams.get("familyname"), person.familyName);
  assert.equal(url.searchParams.get("phone"), person.phone);
  assert.equal(url.searchParams.get("email"), person.email);
  assert.ok(url.search.includes("phone=%2B91"), "+ must be percent-encoded, not read as a space");
});

test("platform routing: iOS gets the vCard, Android and desktop get Google Contacts", () => {
  const and = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36";
  const ios = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1";
  const mac = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15";
  assert.equal(detectPlatform(and, 5), "android");
  assert.equal(detectPlatform(ios, 5), "ios");
  assert.equal(detectPlatform(mac, 5), "ios");
  assert.equal(detectPlatform(mac, 0), "desktop");
  const src = read("src/components/ActionBar.tsx");
  assert.ok(!/download=/.test(src), "no download attribute");
  assert.ok(!/navigator\.share|intent:/.test(src));
  assert.match(src, /href=\{buildGoogleContactsUrl\(\)\} target="_blank" rel="noopener"/);
  assert.match(src, /href=\{files\.vcf\}/);
});

test("no toast hint for Save Contact remains", () => {
  const app = read("src/App.tsx");
  assert.ok(!/saveContact|Tap Open/.test(app));
});

test("vercel.json serves the vCard inline with the exact headers", () => {
  const v = JSON.parse(read("vercel.json")) as { headers: { source: string; headers: { key: string; value: string }[] }[] };
  const rule = v.headers.find((h) => h.source === files.vcf);
  assert.ok(rule, "header rule for " + files.vcf);
  const h = Object.fromEntries(rule.headers.map((x) => [x.key, x.value]));
  assert.equal(h["Content-Type"], "text/vcard; charset=utf-8");
  assert.equal(h["Content-Disposition"], `inline; filename="${files.vcfFilename}"`);
});

test("hosted vCard 3.0 is valid, complete and matches the generator", () => {
  const vcf = read("public" + files.vcf);
  assert.equal(vcf, buildVCard());
  const lines = vcf.split("\r\n");
  assert.equal(lines[0], "BEGIN:VCARD");
  assert.equal(lines[1], "VERSION:3.0");
  assert.equal(lines.at(-2), "END:VCARD");
  assert.ok(!/[^\r]\n/.test(vcf), "all line breaks must be CRLF");
  const esc = (s: string) => s.replace(/,/g, "\\,");
  for (const l of [
    `N:${person.familyName};${person.givenName};;;`,
    `FN:${person.fullName}`,
    `ORG:${person.company}`,
    `TITLE:${person.title}`,
    `TEL;TYPE=CELL,VOICE:${person.phone}`,
    `EMAIL;TYPE=INTERNET,WORK:${person.email}`,
    `URL:${brand.website}`,
    `ADR;TYPE=WORK:;;${esc(address.street)};${address.city};${address.region};${address.postalCode};${address.country}`,
  ]) assert.ok(lines.includes(l), l);
});
