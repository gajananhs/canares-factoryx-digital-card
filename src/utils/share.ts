import { CARD_URL, brand, person } from "../config/card.ts";

export type ShareResult = "shared" | "copied" | "cancelled" | "failed";

async function copy(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to legacy copy */
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

/** Always shares the permanent production URL, never the current origin. */
export async function shareCard(): Promise<ShareResult> {
  const data = {
    title: `${person.fullName} | ${brand.name}`,
    text: `${person.fullName}, ${person.title}, ${person.company}. ${brand.tagline.join(" ")}`,
    url: CARD_URL,
  };
  if (typeof navigator.share === "function") {
    try {
      await navigator.share(data);
      return "shared";
    } catch (err) {
      if ((err as DOMException)?.name === "AbortError") return "cancelled";
    }
  }
  return (await copy(CARD_URL)) ? "copied" : "failed";
}

export const copyCardUrl = () => copy(CARD_URL);
