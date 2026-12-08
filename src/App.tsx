import { useCallback, useEffect, useRef, useState } from "react";
import { ActionBar } from "./components/ActionBar.tsx";
import { BrandHeader } from "./components/BrandHeader.tsx";
import { ContactList } from "./components/ContactList.tsx";
import { ProductSection } from "./components/ProductSection.tsx";
import { Profile } from "./components/Profile.tsx";
import { CARD_URL, brand, fullAddress, person } from "./config/card.ts";
import { saveContact } from "./utils/saveContact.ts";
import { shareCard } from "./utils/share.ts";

export default function App() {
  const [toast, setToast] = useState<string | null>(null);
  const timer = useRef<number>();

  const notify = (msg: string, ms = 2600) => {
    setToast(msg);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(null), ms);
  };
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onShare = useCallback(async () => {
    const r = await shareCard();
    if (r === "copied") notify("Card link copied to clipboard");
    else if (r === "failed") notify(`Copy this link: ${CARD_URL}`);
  }, []);

  const onSaveContact = useCallback(async () => {
    const r = await saveContact();
    if (r === "opened" && /Android/i.test(navigator.userAgent))
      notify("Tap Open on the contact file to add it to Contacts", 5000);
  }, []);

  return (
    <div className="page">
      <main className="card">
        <div className="card-bar" aria-hidden />
        <div className="col-id">
          <BrandHeader />
          <Profile />
          <ActionBar onShare={onShare} onSaveContact={onSaveContact} />
        </div>
        <div className="col-contact">
          <ContactList />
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
