import { test, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { address, brand, files, person } from "../src/config/card.ts";
import { SHARE_FILENAME, canShareVCard, detectPlatform, makeVCardFile, saveContact } from "../src/utils/saveContact.ts";
import { buildVCard } from "../src/utils/vcard.ts";

const UA = {
  androidChrome: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
  iphoneSafari: "Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1",
  ipadOS: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15",
  desktopChrome: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
};

// ---- minimal browser stubs ----
type Log = { assigned: string[]; downloads: { href: string; download: string }[]; shared: unknown[] };
let log: Log;
const g = globalThis as Record<string, unknown>;
function setNavigator(nav: Record<string, unknown>) {
  Object.defineProperty(globalThis, "navigator", { value: { userAgent: UA.desktopChrome, maxTouchPoints: 0, ...nav }, configurable: true });
}
beforeEach(() => {
  log = { assigned: [], downloads: [], shared: [] };
  g.window = { location: { assign: (u: string) => log.assigned.push(u) } };
  g.document = {
    createElement: () => {
      const a = { href: "", download: "", click: () => log.downloads.push({ href: a.href, download: a.download }), remove() {} };
      return a;
    },
    body: { appendChild() {} },
  };
});

test("platform detection", () => {
  assert.equal(detectPlatform(UA.androidChrome, 5), "android");
  assert.equal(detectPlatform(UA.iphoneSafari, 5), "ios");
  assert.equal(detectPlatform(UA.ipadOS, 5), "ios");
  assert.equal(detectPlatform(UA.ipadOS, 0), "desktop");
  assert.equal(detectPlatform(UA.desktopChrome, 0), "desktop");
});

test("vCard file object: name, MIME type, content", async () => {
  const f = makeVCardFile();
  assert.equal(f.name, SHARE_FILENAME);
  assert.equal(f.type, "text/vcard");
  assert.equal(await f.text(), buildVCard());
});

test("share sheet used when canShare accepts the file (e.g. iOS Safari)", async () => {
  setNavigator({
    userAgent: UA.iphoneSafari,
    canShare: (d: { files?: File[] }) => !!d.files?.every((f) => f.name.endsWith(".vcf")),
    share: async (d: unknown) => { log.shared.push(d); },
  });
  assert.equal(canShareVCard(), true);
  assert.equal(await saveContact("ios"), "shared");
  assert.equal(log.shared.length, 1);
  const d = log.shared[0] as { files: File[] };
  assert.equal(d.files[0].name, SHARE_FILENAME);
  assert.equal(log.assigned.length + log.downloads.length, 0, "no download when share works");
});

test("cancelling the share sheet does nothing else", async () => {
  setNavigator({
    canShare: () => true,
    share: async () => { throw Object.assign(new Error("x"), { name: "AbortError" }); },
  });
  assert.equal(await saveContact("android"), "cancelled");
  assert.equal(log.assigned.length + log.downloads.length, 0);
});

test("share failure falls back to the hosted vCard", async () => {
  setNavigator({
    canShare: () => true,
    share: async () => { throw Object.assign(new Error("x"), { name: "NotAllowedError" }); },
  });
  assert.equal(await saveContact("ios"), "opened");
  assert.deepEqual(log.assigned, [files.vcf]);
});

test("Android Chrome (.vcf not shareable): opens hosted vCard, no intent URL", async () => {
  setNavigator({ userAgent: UA.androidChrome, canShare: () => false, share: async () => {} });
  assert.equal(await saveContact("android"), "opened");
  assert.deepEqual(log.assigned, [files.vcf]);
  assert.ok(!log.assigned.some((u) => u.startsWith("intent:")));
});

test("desktop without file sharing: downloads with a proper filename", async () => {
  setNavigator({});
  assert.equal(await saveContact("desktop"), "downloaded");
  assert.deepEqual(log.downloads, [{ href: files.vcf, download: SHARE_FILENAME }]);
});

test("hosted vCard 3.0 is valid and matches the generator", () => {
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
