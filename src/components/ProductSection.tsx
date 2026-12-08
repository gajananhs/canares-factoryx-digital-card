import { useState } from "react";
import {
  ArrowUpRight, Boxes, CalendarClock, ChevronDown, ClipboardCheck, Factory, Handshake,
  ListChecks, MapPinned, PenTool, Receipt, ShieldCheck, ShoppingCart, Smartphone,
  Sparkles, Store, Truck, UserCheck, Users, Workflow, Wrench,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { brand, capabilities, product } from "../config/card.ts";

const icons: Record<(typeof capabilities)[number], LucideIcon> = {
  "Manufacturing ERP": Factory,
  "Design & Engineering": PenTool,
  "Production Planning & MRP": CalendarClock,
  "Shop Floor Management": Wrench,
  "Quality Management": ShieldCheck,
  "Inventory Management": Boxes,
  "Purchase & Procurement": ShoppingCart,
  "Supplier Management": Handshake,
  "Dealer Management": Store,
  "CRM & Sales": Users,
  "Dispatch Management": Truck,
  "Billing, GST & Tally": Receipt,
  "HR & Attendance": UserCheck,
  "Tasks & Collaboration": ListChecks,
  "Field Sales": MapPinned,
  "Workflow Automation": Workflow,
  "AI-Powered Capabilities": Sparkles,
  "Mobile Access": Smartphone,
};

const PREVIEW = 6;

export function ProductSection() {
  const [open, setOpen] = useState(false);
  const shown = open ? capabilities : capabilities.slice(0, PREVIEW);

  return (
    <section className="product" aria-labelledby="product-h">
      <div className="product-head">
        <p className="eyebrow"><ClipboardCheck aria-hidden /> {brand.name}</p>
        <h2 id="product-h">{product.intro}</h2>
        <p className="product-stmt">{product.statement}</p>
      </div>

      <dl className="stats">
        {product.stats.map((s) => (
          <div key={s.label}>
            <dt>{s.label}</dt>
            <dd>{s.value}</dd>
          </div>
        ))}
      </dl>

      <ul className="caps" id="caps">
        {shown.map((c) => {
          const Icon = icons[c];
          return (
            <li key={c}>
              <Icon aria-hidden /> {c}
            </li>
          );
        })}
      </ul>

      <div className="product-cta">
        <button
          type="button"
          className="btn btn-ghost"
          aria-expanded={open}
          aria-controls="caps"
          onClick={() => setOpen((o) => !o)}
        >
          {open ? "Show fewer" : `View all ${capabilities.length} modules`}
          <ChevronDown aria-hidden className={open ? "flip" : ""} />
        </button>
        <a className="btn btn-primary" href={brand.website} target="_blank" rel="noopener">
          Explore CANARES Factoryx <ArrowUpRight aria-hidden />
        </a>
      </div>
    </section>
  );
}
