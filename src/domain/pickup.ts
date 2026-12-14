import type { Order } from "../types";
import { hashString } from "./camera";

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


/** Số phần ăn tối đa bếp nhận cho mỗi khung giờ của một quầy. */
export const SLOT_CAPACITY = 12;

/** Số phần đã có người khác đặt (mô phỏng, ổn định theo quầy và giờ). Khoảng 1/4 khung giờ đã đầy. */
export function simulatedBooked(stallId: string, slot: Date, capacity = SLOT_CAPACITY): number {
  const key = `${stallId}|${slot.getHours()}:${slot.getMinutes()}`;
  return Math.min(capacity, hashString(key) % (capacity + 4));
}

/** Số phần còn nhận được ở khung giờ, đã trừ cả các đơn đặt trên máy này. */
export function slotRemaining(stallId: string, slot: Date, orders: Order[], capacity = SLOT_CAPACITY): number {
  const iso = slot.toISOString();
  const mine = orders.filter((o) => o.stallId === stallId && o.pickupSlot === iso).reduce((s, o) => s + o.lines.reduce((a, l) => a + l.qty, 0), 0);
  return Math.max(0, capacity - simulatedBooked(stallId, slot, capacity) - mine);
}
