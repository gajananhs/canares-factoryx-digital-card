# CANARES Factoryx Digital Visiting Card

Digital visiting card for **Gajanan HS, Managing Director, Canares Automation Pvt. Ltd.**
**CANARES Factoryx: Human mind leads. Agents deliver.**

Production URL: https://card.canaressofttech.com

## Stack
React 18, Vite 6, TypeScript, plain CSS, lucide-react icons. `qrcode` is used at build time only, so no QR library ships to visitors. There is no backend.

## Project layout
```
src/config/card.ts        all contact, brand and product details (single source of truth)
src/utils/vcard.ts        vCard 3.0 builder (RFC 2426 escaping, CRLF line endings)
src/utils/share.ts        Web Share API with clipboard fallback; always shares the production URL
src/components/           BrandHeader, Profile, ActionBar, ContactList, QrPanel, ProductSection
src/styles/global.css     brand tokens and responsive layout
scripts/generate-assets.ts  regenerates the .vcf and both QR PNGs from the config
public/                   vCard, QR PNGs, favicon, OG image
vercel.json               serves .vcf as text/vcard so phones open the "add contact" sheet
```

## Two QR codes
| QR | Payload | Error correction | Use |
|---|---|---|---|
| `public/qr/Gajanan-HS-Contact-QR.png` | full vCard 3.0 | Q | scan to save contact directly |
| `public/qr/Factoryx-Digital-Card-QR.png` | `https://card.canaressofttech.com` | H | print on cards, brochures, slides |

## Updating details
1. Edit `src/config/card.ts`.
2. `npm run assets` regenerates the `.vcf` and both QR PNGs (needs Node 22.18 or newer).
3. Commit and push to `main`; Vercel redeploys automatically.

## Commands
```
npm install
npm run dev       # local dev server
npm run build     # type-check and production build to dist/
npm run preview   # serve dist/
```

## Deployment (Vercel)
- Framework preset: Vite. Build command `npm run build`, output `dist`, production branch `main`.
- Custom domain: `card.canaressofttech.com`. Add only a CNAME record for the `card` host, using the target Vercel shows in Project → Settings → Domains. Do not change the root domain, `www`, or nameservers.
