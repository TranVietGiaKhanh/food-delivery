import type { Lang } from "../types";

/** 45000 → "45.000₫" (vi) hoặc "45,000₫" (ja). */
export function formatPrice(amount: number, lang: Lang): string {
  const sep = lang === "vi" ? "." : ",";
  return Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, sep) + "₫";
}
