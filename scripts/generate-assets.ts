/**
 * Generates the static QR PNGs and the .vcf from src/config/card.ts.
 * Run: npm run assets   (Node 22.18+ runs TypeScript directly)
 */
import { mkdirSync, writeFileSync } from "node:fs";
import QRCode from "qrcode";
import { CARD_URL, files } from "../src/config/card.ts";
import { buildVCard } from "../src/utils/vcard.ts";

const pub = new URL("../public/", import.meta.url);
mkdirSync(new URL("qr/", pub), { recursive: true });

const vcf = buildVCard();
writeFileSync(new URL("." + files.vcf, pub), vcf);

const opts = {
  margin: 4,
  width: 1200,
  color: { dark: "#17212B", light: "#FFFFFF" },
} as const;

// Contact QR: vCard payload. Level Q keeps modules large enough to scan from a phone screen.
await QRCode.toFile(new URL("." + files.contactQr, pub).pathname, vcf, { ...opts, errorCorrectionLevel: "Q" });
// Card QR: URL payload, short, so level H (30% recovery) for print use.
await QRCode.toFile(new URL("." + files.cardQr, pub).pathname, CARD_URL, { ...opts, errorCorrectionLevel: "H" });

console.log("vcf bytes", vcf.length);
console.log("written", files.vcf, files.contactQr, files.cardQr);
