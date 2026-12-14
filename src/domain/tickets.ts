import type { Ticket, TicketPlan, TicketUsage } from "../types";

export class TicketError extends Error {
  constructor(public readonly code: "NO_TICKET" | "NOT_ENOUGH" | "INVALID_PLAN", public readonly available = 0) {
    super(code);
  }
}

/** Mua gói vé (không thu tiền thật): hạn dùng = cuối ngày thứ `days` tính từ hôm nay. */
export function purchaseTicket(plan: TicketPlan, now: Date, id: string): Ticket {
  if (!validatePlan(plan)) throw new TicketError("INVALID_PLAN");
  const expires = new Date(now);
  expires.setDate(expires.getDate() + plan.days - 1);
  expires.setHours(23, 59, 59, 999);
  return { id, planId: plan.id, name: plan.name, totalMeals: plan.meals, remaining: plan.meals, purchasedAt: now.toISOString(), expiresAt: expires.toISOString() };
}

export const isActive = (t: Ticket, now: Date) => t.remaining > 0 && new Date(t.expiresAt).getTime() >= now.getTime();

/** Tổng suất còn dùng được (chưa hết hạn). */
export function availableMeals(tickets: Ticket[], now: Date): number {
  return tickets.filter((t) => isActive(t, now)).reduce((s, t) => s + t.remaining, 0);
}

/**
 * Trừ `meals` suất, ưu tiên vé hết hạn sớm nhất. Không đủ suất → TicketError, không trừ gì cả.
 */
export function consumeMeals(tickets: Ticket[], meals: number, now: Date): { tickets: Ticket[]; usage: TicketUsage[] } {
  const usable = tickets.filter((t) => isActive(t, now)).sort((a, b) => a.expiresAt.localeCompare(b.expiresAt));
  if (usable.length === 0) throw new TicketError("NO_TICKET");
  const available = usable.reduce((s, t) => s + t.remaining, 0);
  if (available < meals) throw new TicketError("NOT_ENOUGH", available);
  let left = meals;
  const usage: TicketUsage[] = [];
  for (const t of usable) {
    if (left === 0) break;
    const take = Math.min(t.remaining, left);
    usage.push({ ticketId: t.id, meals: take });
    left -= take;
  }
  const byId = new Map(usage.map((u) => [u.ticketId, u.meals]));
  return { tickets: tickets.map((t) => (byId.has(t.id) ? { ...t, remaining: t.remaining - byId.get(t.id)! } : t)), usage };
}

export function validatePlan(p: TicketPlan): boolean {
  return (
    p.name.ja.trim().length > 0 && p.name.vi.trim().length > 0 &&
    Number.isInteger(p.meals) && p.meals >= 1 && p.meals <= 200 &&
    Number.isInteger(p.days) && p.days >= 1 && p.days <= 366 &&
    Number.isFinite(p.price) && p.price >= 0
  );
}

export function daysLeft(t: Ticket, now: Date): number {
  return Math.max(0, Math.ceil((new Date(t.expiresAt).getTime() - now.getTime()) / 86_400_000));
}

/** Giá lẻ trung bình một suất, dùng để tính số tiền tiết kiệm khi mua gói. */
export const REFERENCE_MEAL_PRICE = 45000;

export function planPerMeal(p: TicketPlan): number {
  return Math.round(p.price / p.meals);
}

export function planSavings(p: TicketPlan, reference = REFERENCE_MEAL_PRICE): number {
  return Math.max(0, p.meals * reference - p.price);
}
