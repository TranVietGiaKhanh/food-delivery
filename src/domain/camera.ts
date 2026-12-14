function hash(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

/** Số người đang xem camera (mô phỏng): ổn định theo quầy, dao động nhẹ theo thời gian. */
export function viewerCount(stallId: string, now: Date): number {
  const h = hash(stallId);
  const base = 8 + (h % 25);
  const t = now.getTime() / 15000;
  return Math.max(1, Math.round(base + 3 * Math.sin(t + (h % 10)) + 2 * Math.sin(t / 3.7 + (h % 7))));
}

export { hash as hashString };
