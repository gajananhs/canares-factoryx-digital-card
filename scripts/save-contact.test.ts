import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { address, brand, files, person } from "../src/config/card.ts";
import { buildVCard } from "../src/utils/vcard.ts";

const root = new URL("../", import.meta.url);
const read = (p: string) => readFileSync(new URL(p, root), "utf8");

test("Save Contact is a direct link to the vCard: no download attribute, no JS handler", () => {
  const src = read("src/components/ActionBar.tsx");
  assert.match(src, /<a className="btn btn-primary btn-wide" href=\{files\.vcf\}/);
  assert.ok(!/download=/.test(src), "no download attribute");
  assert.ok(!/onSaveContact|navigator\.share|intent:/.test(src));
  assert.equal(files.vcf, "/Gajanan-HS-Canares-Factoryx.vcf");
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
