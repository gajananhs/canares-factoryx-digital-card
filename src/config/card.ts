/**
 * Single source of truth for every detail shown on the card,
 * encoded in the vCard, and printed in the QR codes.
 * Edit here, then run `npm run assets` to regenerate the QR PNGs and .vcf.
 */

export const CARD_URL = "https://card.canaressofttech.com";

export const brand = {
  name: "CANARES Factoryx",
  wordmarkPrimary: "CANARES",
  wordmarkSecondary: "Factoryx",
  tagline: ["Human mind leads.", "Agents deliver."] as const,
  website: "https://canaressofttech.com",
  websiteLabel: "canaressofttech.com",
};

export const person = {
  givenName: "Gajanan",
  familyName: "HS",
  fullName: "Gajanan HS",
  title: "Managing Director",
  company: "Canares Automation Pvt. Ltd.",
  phone: "+919448066046",
  phoneDisplay: "+91 9448066046",
  email: "gajanan@canares.com",
};

export const address = {
  street: "Plot No. 85/0, Industrial Suburb, Industrial Layout, Yeshwanthpur",
  city: "Bengaluru",
  region: "Karnataka",
  postalCode: "560022",
  country: "India",
  shortLabel: "Bengaluru, Karnataka, India",
};

export const fullAddress = `${address.street}, ${address.city}, ${address.region} ${address.postalCode}, ${address.country}`;

export const mapsUrl =
  "https://www.google.com/maps/search/?api=1&query=" +
  encodeURIComponent(`${person.company}, ${fullAddress}`);

export const product = {
  intro:
    "An intelligent manufacturing platform connecting your entire factory through integrated ERP, workflows and automation.",
  statement: "18 integrated modules. 109 features. One connected manufacturing platform.",
  stats: [
    { value: "18", label: "Integrated modules" },
    { value: "109", label: "Features" },
    { value: "1", label: "Connected platform" },
  ],
};

export const capabilities = [
  "Manufacturing ERP",
  "Design & Engineering",
  "Production Planning & MRP",
  "Shop Floor Management",
  "Quality Management",
  "Inventory Management",
  "Purchase & Procurement",
  "Supplier Management",
  "Dealer Management",
  "CRM & Sales",
  "Dispatch Management",
  "Billing, GST & Tally",
  "HR & Attendance",
  "Tasks & Collaboration",
  "Field Sales",
  "Workflow Automation",
  "AI-Powered Capabilities",
  "Mobile Access",
] as const;

export const files = {
  vcf: "/Gajanan-HS-Canares-Factoryx.vcf",
  vcfFilename: "Gajanan-HS-Canares-Factoryx.vcf",
  contactQr: "/qr/Gajanan-HS-Contact-QR.png",
  cardQr: "/qr/Factoryx-Digital-Card-QR.png",
};
