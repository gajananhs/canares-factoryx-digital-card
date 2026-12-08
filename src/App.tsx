import { useCallback, useEffect, useRef, useState } from "react";
import { ActionBar } from "./components/ActionBar.tsx";
import { BrandHeader } from "./components/BrandHeader.tsx";
import { ContactList } from "./components/ContactList.tsx";
import { ProductSection } from "./components/ProductSection.tsx";
import { Profile } from "./components/Profile.tsx";
import { QrPanel } from "./components/QrPanel.tsx";
import { CARD_URL, brand, fullAddress, person } from "./config/card.ts";
import { shareCard } from "./utils/share.ts";

export default function App() {
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<number>();

  const notify = (msg: string) => {
    setToast(msg);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), 2600);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onShare = useCallback(async () => {
    const r = await shareCard();
    if (r === "copied") notify("Card link copied to clipboard");
    else if (r === "failed") notify(`Copy this link: ${CARD_URL}`);
  }, []);

  return (
    <div className="page">
      <main className="card">
        <div className="card-bar" aria-hidden />
        <div className="col-id">
          <BrandHeader />
          <Profile />
          <ActionBar onShare={onShare} />
          <ContactList />
        </div>
        <div className="col-qr">
          <QrPanel />
        </div>
        <ProductSection />
        <footer className="foot">
          <span><b>{brand.name}</b> · {person.company}</span>
          <span>{fullAddress}</span>
        </footer>
      </main>
      <div className={`toast${toast ? " show" : ""}`} role="status" aria-live="polite">
        {toast}
      </div>
    </div>
  );
}
