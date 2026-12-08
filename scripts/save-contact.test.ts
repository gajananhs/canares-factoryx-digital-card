import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { CARD_URL, address, brand, files, fullAddress, person } from "../src/config/card.ts";
import { buildAndroidInsertIntent, detectPlatform, getSaveContactLink } from "../src/utils/saveContact.ts";
import { buildVCard } from "../src/utils/vcard.ts";

const UA = {
  androidChrome: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
  samsung: "Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/26.0 Chrome/122.0.0.0 Mobile Safari/537.36",
  androidWebView: "Mozilla/5.0 (Linux; Android 13; SM-A536E; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/131.0.0.0 Mobile Safari/537.36",
  iphoneSafari: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
  ipadOS: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15",
  desktopChrome: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
};

test("platform detection", () => {
  assert.equal(detectPlatform(UA.androidChrome, 5), "android");
  assert.equal(detectPlatform(UA.samsung, 5), "android");
  assert.equal(detectPlatform(UA.androidWebView, 5), "android-webview");
  assert.equal(detectPlatform(UA.iphoneSafari, 5), "ios");
  assert.equal(detectPlatform(UA.ipadOS, 5), "ios");
  assert.equal(detectPlatform(UA.ipadOS, 0), "desktop");
  assert.equal(detectPlatform(UA.desktopChrome, 0), "desktop");
});

test("link per platform: no forced download on mobile", () => {
  const android = getSaveContactLink("android");
  assert.match(android.href, /^intent:#Intent;action=android\.intent\.action\.INSERT;/);
  assert.equal(android.download, undefined);
  for (const p of ["ios", "android-webview"] as const) {
    const l = getSaveContactLink(p);
    assert.equal(l.href, files.vcf);
    assert.equal(l.download, undefined);
  }
  const desk = getSaveContactLink("desktop");
  assert.equal(desk.href, files.vcf);
  assert.ok(desk.download?.endsWith(".vcf"));
});

test("android intent carries every field, correctly encoded", () => {
  const href = buildAndroidInsertIntent();
  assert.ok(href.endsWith(";end"));
  assert.ok(!/\s/.test(href), "intent URL must contain no raw whitespace");
  const body = href.slice("intent:#Intent;".length, -";end".length);
  const kv = Object.fromEntries(
    body.split(";").map((p) => {
      const i = p.indexOf("=");
      return [p.slice(0, i), decodeURIComponent(p.slice(i + 1))];
    }),
  );
  assert.equal(kv.action, "android.intent.action.INSERT");
  assert.equal(kv.type, "vnd.android.cursor.dir/raw_contact");
  assert.equal(kv["S.name"], person.fullName);
  assert.equal(kv["S.company"], person.company);
  assert.equal(kv["S.job_title"], person.title);
  assert.equal(kv["S.phone"], person.phone);
  assert.equal(kv["S.email"], person.email);
  assert.equal(kv["S.postal"], `${person.company}\n${fullAddress}`);
  assert.ok(kv["S.postal"].includes(address.postalCode));
  assert.ok(kv["S.notes"].includes(brand.website));
  assert.equal(kv["S.browser_fallback_url"], CARD_URL + files.vcf);
  assert.equal(kv["i.phone_type"], "2");
  assert.equal(kv["i.email_type"], "2");
  assert.equal(kv["i.postal_type"], "2");
});

test("vCard 3.0 file is valid and matches the generator", () => {
  const vcf = readFileSync(new URL("../public" + files.vcf, import.meta.url), "utf8");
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
