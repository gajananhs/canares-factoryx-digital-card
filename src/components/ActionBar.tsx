import { Globe, Mail, Phone, Share2, UserPlus } from "lucide-react";
import { brand, person } from "../config/card.ts";

type Props = { onShare: () => void; onSaveContact: () => void };

export function ActionBar({ onShare, onSaveContact }: Props) {
  return (
    <nav className="actions" aria-label="Contact actions">
      <button className="btn btn-primary btn-wide" type="button" onClick={onSaveContact}>
        <UserPlus aria-hidden /> Save Contact
      </button>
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
