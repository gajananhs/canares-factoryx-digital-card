import { Globe, Mail, Phone, Share2, UserPlus } from "lucide-react";
import { useMemo } from "react";
import { brand, files, person } from "../config/card.ts";
import { buildGoogleContactsUrl, detectPlatform } from "../utils/googleContacts.ts";

type Props = { onShare: () => void };

export function ActionBar({ onShare }: Props) {
  // Android + desktop: Google Contacts new-contact form in a new tab (name, phone, email
  // prefilled; visitor presses Save). iOS: the vCard opens in the native Contacts preview
  // with every field, which saves to the iPhone's own contacts.
  const ios = useMemo(() => detectPlatform() === "ios", []);

  return (
    <nav className="actions" aria-label="Contact actions">
      {ios ? (
        <a className="btn btn-primary btn-wide" href={files.vcf} type="text/vcard">
          <UserPlus aria-hidden /> Save Contact
        </a>
      ) : (
        <a className="btn btn-primary btn-wide" href={buildGoogleContactsUrl()} target="_blank" rel="noopener">
          <UserPlus aria-hidden /> Save Contact
        </a>
      )}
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
