import type { Order, OrderStatus } from "../types";

/** Mốc thời gian (giây) để bản demo tự chuyển trạng thái. */
export const DEMO_TIMELINE = { cookingAfterSec: 5, readyAfterSec: 12 };
export const STATUS_FLOW: OrderStatus[] = ["received", "cooking", "ready", "pickedUp"];

/** Trạng thái đơn tính theo thời gian từ lúc đặt; "đã nhận đồ" chỉ khi người dùng xác nhận. */
export function orderStatus(order: Pick<Order, "createdAt" | "pickedUpAt">, now: Date): OrderStatus {
  if (order.pickedUpAt) return "pickedUp";
  const elapsed = (now.getTime() - new Date(order.createdAt).getTime()) / 1000;
  if (elapsed >= DEMO_TIMELINE.readyAfterSec) return "ready";
  if (elapsed >= DEMO_TIMELINE.cookingAfterSec) return "cooking";
  return "received";
}

/** Số giây tới lần đổi trạng thái kế tiếp (null nếu không còn tự đổi). */
export function secondsToNextStatus(order: Pick<Order, "createdAt" | "pickedUpAt">, now: Date): number | null {
  const s = orderStatus(order, now);
  const elapsed = (now.getTime() - new Date(order.createdAt).getTime()) / 1000;
  if (s === "received") return Math.max(0, DEMO_TIMELINE.cookingAfterSec - elapsed);
  if (s === "cooking") return Math.max(0, DEMO_TIMELINE.readyAfterSec - elapsed);
  return null;
}

/** Mã nhận đồ: chữ cái quầy + 3 chữ số, không trùng với các đơn chưa nhận đồ. */
export function generatePickupCode(stallCode: string, activeCodes: Iterable<string>, rand: () => number = Math.random): string {
  const used = new Set(activeCodes);
  for (let i = 0; i < 2000; i++) {
    const code = `${stallCode}${String(Math.floor(rand() * 900) + 100)}`;
    if (!used.has(code)) return code;
  }
  for (let n = 100; n < 1000; n++) if (!used.has(`${stallCode}${n}`)) return `${stallCode}${n}`;
  throw new Error("NO_CODE_AVAILABLE");
}

export function canReview(order: Order, now: Date): boolean {
  return orderStatus(order, now) === "pickedUp" && !order.reviewId;
}

/** Đơn sẵn sàng mà chưa nhận đồ → số hiện trên tab. */
export function readyCount(orders: Order[], now: Date): number {
  return orders.filter((o) => orderStatus(o, now) === "ready").length;
}

export function sortOrders(orders: Order[], now: Date): Order[] {
  const rank: Record<OrderStatus, number> = { ready: 0, cooking: 1, received: 2, pickedUp: 3 };
  return [...orders].sort((a, b) => rank[orderStatus(a, now)] - rank[orderStatus(b, now)] || b.createdAt.localeCompare(a.createdAt));
}
