import { useState } from "react";
import { Download, Link2, UserPlus } from "lucide-react";
import { CARD_URL, files } from "../config/card.ts";

type Mode = "contact" | "card";

const modes = {
  contact: {
    tab: "Save contact",
    icon: UserPlus,
    img: files.contactQr,
    alt: "QR code containing Gajanan HS's contact card",
    label: "SCAN TO SAVE CONTACT",
    hint: "Your phone camera will offer to add the contact.",
    downloadName: "Gajanan-HS-Contact-QR.png",
  },
  card: {
    tab: "View card",
    icon: Link2,
    img: files.cardQr,
    alt: `QR code linking to ${CARD_URL}`,
    label: "SCAN TO VIEW DIGITAL CARD",
    hint: CARD_URL.replace("https://", ""),
    downloadName: "Factoryx-Digital-Card-QR.png",
  },
} as const;

export function QrPanel() {
  const [mode, setMode] = useState<Mode>("contact");
  const m = modes[mode];

  return (
    <section className="qr" aria-label="QR codes">
      <div className="qr-tabs" role="tablist">
        {(Object.keys(modes) as Mode[]).map((k) => {
          const Icon = modes[k].icon;
          return (
            <button
              key={k}
              role="tab"
              type="button"
              aria-selected={mode === k}
              className={mode === k ? "on" : ""}
              onClick={() => setMode(k)}
            >
              <Icon aria-hidden /> {modes[k].tab}
            </button>
          );
        })}
      </div>

      <div className="qr-frame">
        <img src={m.img} alt={m.alt} width={260} height={260} />
      </div>
      <p className="qr-label">{m.label}</p>
      <p className="qr-hint">{m.hint}</p>

      <div className="qr-dl">
        <a className="btn btn-sm" href={m.img} download={m.downloadName}>
          <Download aria-hidden /> QR (PNG)
        </a>
        {mode === "contact" ? (
          <a className="btn btn-sm" href={files.vcf} download="Gajanan-HS-Factoryx.vcf">
            <Download aria-hidden /> Contact (.vcf)
          </a>
        ) : (
          <a className="btn btn-sm" href={CARD_URL} target="_blank" rel="noopener">
            <Link2 aria-hidden /> Open link
          </a>
        )}
      </div>
    </section>
  );
}
