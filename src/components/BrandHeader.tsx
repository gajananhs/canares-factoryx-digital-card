import { brand } from "../config/card.ts";

/** Text-based brand lockup (no invented logo mark). */
export function BrandHeader() {
  return (
    <header className="brand">
      <div className="brand-lockup" aria-label={brand.name}>
        <span className="brand-c">{brand.wordmarkPrimary}</span>
        <span className="brand-f">{brand.wordmarkSecondary}</span>
      </div>
      <p className="brand-tag">
        <span>{brand.tagline[0]}</span> <em>{brand.tagline[1]}</em>
      </p>
    </header>
  );
}
