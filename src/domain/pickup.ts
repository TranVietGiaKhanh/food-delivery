/** Khung giờ nhận đồ mỗi `stepMinutes` phút, bắt đầu từ thời điểm sớm nhất bếp kịp làm. */
export function generatePickupSlots(now: Date, prepMinutes: number, count = 12, stepMinutes = 15): Date[] {
  const earliest = now.getTime() + prepMinutes * 60_000;
  const step = stepMinutes * 60_000;
  const first = new Date(Math.ceil(earliest / step) * step);
  first.setSeconds(0, 0);
  return Array.from({ length: count }, (_, i) => new Date(first.getTime() + i * step));
}

/** Khung giờ còn hợp lệ (chưa quá thời điểm sớm nhất có thể nhận). */
export function isSlotStillValid(slot: Date, now: Date, prepMinutes: number): boolean {
  return slot.getTime() >= now.getTime() + prepMinutes * 60_000 - 60_000;
}
