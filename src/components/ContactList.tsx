import { Globe, Mail, MapPin, Phone } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { address, brand, mapsUrl, person } from "../config/card.ts";

type Item = { icon: LucideIcon; label: string; value: string; href: string; external?: boolean };

const items: Item[] = [
  { icon: Phone, label: "Phone", value: person.phoneDisplay, href: `tel:${person.phone}` },
  { icon: Mail, label: "Email", value: person.email, href: `mailto:${person.email}` },
  { icon: Globe, label: "Website", value: brand.websiteLabel, href: brand.website, external: true },
  { icon: MapPin, label: "Office", value: address.shortLabel, href: mapsUrl, external: true },
];

export function ContactList() {
  return (
    <ul className="contacts">
      {items.map(({ icon: Icon, label, value, href, external }) => (
        <li key={label}>
          <a href={href} {...(external ? { target: "_blank", rel: "noopener" } : {})}>
            <span className="contact-ic"><Icon aria-hidden /></span>
            <span className="contact-txt">
              <small>{label}</small>
              {value}
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
