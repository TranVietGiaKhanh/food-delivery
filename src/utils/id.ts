/** Mã ngẫu nhiên chỉ gồm chữ thường, số và "-" (dùng được trong đường dẫn #name). */
export function newId(prefix: string): string {
  const rnd = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID().replace(/-/g, "").slice(0, 8) : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${Date.now().toString(36)}${rnd}`;
}
