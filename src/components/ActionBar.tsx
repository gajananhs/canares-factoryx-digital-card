import { Globe, Mail, Phone, Share2, UserPlus } from "lucide-react";
import { useMemo } from "react";
import { brand, person } from "../config/card.ts";
import { getSaveContactLink } from "../utils/saveContact.ts";

type Props = { onShare: () => void };

export function ActionBar({ onShare }: Props) {
  // Android: native "Create contact" intent. iOS: inline .vcf → Contacts preview. Desktop: .vcf download.
  const save = useMemo(() => getSaveContactLink(), []);

  return (
    <nav className="actions" aria-label="Contact actions">
      <a className="btn btn-primary btn-wide" href={save.href} download={save.download}>
        <UserPlus aria-hidden /> Save Contact
      </a>
      <a className="btn btn-blue" href={`tel:${person.phone}`}>
        <Phone aria-hidden /> Call Now
      </a>
      <a className="btn" href={`mailto:${person.email}`}>
        <Mail aria-hidden /> Email
      </a>
      <a className="btn" href={brand.website} target="_blank" rel="noopener">
        <Globe aria-hidden /> Visit Website
      </a>
      <button className="btn" type="button" onClick={onShare}>
        <Share2 aria-hidden /> Share Card
      </button>
    </nav>
  );
}
