import { describe, expect, it } from "vitest";
import type { Order, Review, Ticket, TicketPlan } from "../types";
import { STALLS, SAMPLE_REVIEWS, DEFAULT_TICKET_PLANS } from "../data/sampleData";
import { averageScores, isValidScores, reviewsForStall, stallsByHygiene } from "./ratings";
import { addToCart, cartLines, EMPTY_CART, linesCount, linesTotal, qtyOf, setQty } from "./cart";
import { generatePickupSlots, isSlotStillValid } from "./pickup";
import { canReview, generatePickupCode, orderStatus, readyCount, secondsToNextStatus } from "./orders";
import { availableMeals, consumeMeals, purchaseTicket, TicketError, validatePlan } from "./tickets";
import { dataUrlBytes, fitWithin } from "./image";
import { formatPrice } from "./money";

const review = (stallId: string, s: [number, number, number, number], createdAt = "2026-01-01T00:00:00Z"): Review => ({
  id: Math.random().toString(36), stallId, reviewer: "x", createdAt,
  scores: { price: s[0], taste: s[1], look: s[2], hygiene: s[3] },
});

describe("ratings", () => {
  it("averages each criterion and overall", () => {
    const a = averageScores([review("a", [5, 4, 3, 2]), review("a", [4, 4, 4, 5])]);
    expect(a).toMatchObject({ price: 4.5, taste: 4, look: 3.5, hygiene: 3.5, count: 2 });
    expect(a.overall).toBe(3.9);
  });
  it("returns zeros when empty", () => {
    expect(averageScores([])).toMatchObject({ hygiene: 0, count: 0 });
  });
  it("sorts stalls by hygiene descending", () => {
    const stalls = STALLS.slice(0, 3);
    const reviews = [review(stalls[0].id, [3, 3, 3, 2]), review(stalls[1].id, [3, 3, 3, 5]), review(stalls[2].id, [3, 3, 3, 4])];
    expect(stallsByHygiene(stalls, reviews).map((x) => x.stall.id)).toEqual([stalls[1].id, stalls[2].id, stalls[0].id]);
  });
  it("sample data sorts without error and every stall has reviews", () => {
    const list = stallsByHygiene(STALLS, SAMPLE_REVIEWS);
    expect(list).toHaveLength(4);
    list.forEach((x) => expect(x.summary.count).toBeGreaterThan(0));
    for (let i = 1; i < list.length; i++) expect(list[i - 1].summary.hygiene).toBeGreaterThanOrEqual(list[i].summary.hygiene);
  });
  it("lists stall reviews newest first", () => {
    const r = reviewsForStall([review("a", [1, 1, 1, 1], "2026-01-01"), review("a", [1, 1, 1, 1], "2026-02-01"), review("b", [1, 1, 1, 1])], "a");
    expect(r.map((x) => x.createdAt)).toEqual(["2026-02-01", "2026-01-01"]);
  });
  it("validates 1..5 integer scores for all four criteria", () => {
    expect(isValidScores({ price: 1, taste: 5, look: 3, hygiene: 2 })).toBe(true);
    expect(isValidScores({ price: 0, taste: 5, look: 3, hygiene: 2 })).toBe(false);
    expect(isValidScores({ price: 1, taste: 5, look: 3 })).toBe(false);
  });
});

describe("cart", () => {
  const stall = STALLS[0];
  it("adds, increments, decrements and removes", () => {
    let c = addToCart(EMPTY_CART, stall.id, stall.menu[0].id);
    c = addToCart(c, stall.id, stall.menu[0].id);
    c = addToCart(c, stall.id, stall.menu[1].id);
    expect(qtyOf(c, stall.menu[0].id)).toBe(2);
    c = setQty(c, stall.menu[0].id, 1);
    expect(qtyOf(c, stall.menu[0].id)).toBe(1);
    c = setQty(c, stall.menu[0].id, 0);
    expect(c.lines).toHaveLength(1);
    c = setQty(c, stall.menu[1].id, 0);
    expect(c).toEqual(EMPTY_CART);
  });
  it("resets when adding from another stall", () => {
    let c = addToCart(EMPTY_CART, stall.id, stall.menu[0].id);
    c = addToCart(c, STALLS[1].id, STALLS[1].menu[0].id);
    expect(c.stallId).toBe(STALLS[1].id);
    expect(c.lines).toHaveLength(1);
  });
  it("computes totals from menu prices", () => {
    let c = addToCart(EMPTY_CART, stall.id, stall.menu[0].id);
    c = setQty(c, stall.menu[0].id, 3);
    c = addToCart(c, stall.id, stall.menu[1].id);
    const lines = cartLines(c, stall);
    expect(linesTotal(lines)).toBe(stall.menu[0].price * 3 + stall.menu[1].price);
    expect(linesCount(lines)).toBe(4);
  });
});

describe("pickup slots", () => {
  it("starts at the next 15-minute boundary after prep time", () => {
    const now = new Date(2026, 0, 1, 11, 52, 30);
    const slots = generatePickupSlots(now, 10, 4);
    expect(slots.map((d) => `${d.getHours()}:${d.getMinutes()}`)).toEqual(["12:15", "12:30", "12:45", "13:0"]);
  });
  it("keeps exact boundary", () => {
    const now = new Date(2026, 0, 1, 11, 50, 0);
    expect(generatePickupSlots(now, 10, 1)[0].getMinutes()).toBe(0);
  });
  it("detects stale slots", () => {
    const slot = new Date(2026, 0, 1, 12, 0);
    expect(isSlotStillValid(slot, new Date(2026, 0, 1, 11, 45), 10)).toBe(true);
    expect(isSlotStillValid(slot, new Date(2026, 0, 1, 11, 55), 10)).toBe(false);
  });
});

describe("orders", () => {
  const created = new Date("2026-01-01T12:00:00Z");
  const at = (sec: number) => new Date(created.getTime() + sec * 1000);
  const base = { createdAt: created.toISOString() } as Order;
  it("progresses received → cooking → ready by elapsed time", () => {
    expect(orderStatus(base, at(0))).toBe("received");
    expect(orderStatus(base, at(5))).toBe("cooking");
    expect(orderStatus(base, at(12))).toBe("ready");
    expect(orderStatus(base, at(9999))).toBe("ready");
    expect(secondsToNextStatus(base, at(2))).toBe(3);
    expect(secondsToNextStatus(base, at(20))).toBeNull();
  });
  it("is pickedUp only after confirmation, and only then reviewable once", () => {
    const o = { ...base, pickedUpAt: at(30).toISOString() } as Order;
    expect(orderStatus(o, at(31))).toBe("pickedUp");
    expect(canReview(base, at(100))).toBe(false);
    expect(canReview(o, at(100))).toBe(true);
    expect(canReview({ ...o, reviewId: "r1" }, at(100))).toBe(false);
  });
  it("counts ready orders for the badge", () => {
    const orders = [base, { ...base, createdAt: at(10).toISOString() }, { ...base, pickedUpAt: at(1).toISOString() }] as Order[];
    expect(readyCount(orders, at(15))).toBe(1);
  });
  it("generates unique codes with stall prefix", () => {
    const seq = [0.0, 0.0, 0.5];
    let i = 0;
    const code = generatePickupCode("A", ["A100"], () => seq[i++]);
    expect(code).toBe("A550");
    expect(generatePickupCode("B", [])).toMatch(/^B\d{3}$/);
  });
  it("falls back to scanning when random keeps colliding", () => {
    const used = Array.from({ length: 899 }, (_, k) => `C${k + 100}`);
    expect(generatePickupCode("C", used, () => 0)).toBe("C999");
  });
});

describe("tickets", () => {
  const now = new Date(2026, 0, 10, 9, 0);
  const plan: TicketPlan = DEFAULT_TICKET_PLANS[0];
  it("purchase sets meals and expiry at end of last day", () => {
    const t = purchaseTicket(plan, now, "t1");
    expect(t.remaining).toBe(plan.meals);
    const exp = new Date(t.expiresAt);
    expect(exp.getDate()).toBe(10 + plan.days - 1);
    expect(exp.getHours()).toBe(23);
  });
  it("consumes from earliest-expiring ticket first and spans tickets", () => {
    const a: Ticket = { ...purchaseTicket({ ...plan, meals: 2, days: 3 }, now, "a") };
    const b: Ticket = { ...purchaseTicket({ ...plan, meals: 5, days: 30 }, now, "b") };
    const { tickets, usage } = consumeMeals([b, a], 4, now);
    expect(usage).toEqual([{ ticketId: "a", meals: 2 }, { ticketId: "b", meals: 2 }]);
    expect(tickets.find((t) => t.id === "a")!.remaining).toBe(0);
    expect(tickets.find((t) => t.id === "b")!.remaining).toBe(3);
  });
  it("throws without changing anything when not enough meals", () => {
    const a = purchaseTicket({ ...plan, meals: 2 }, now, "a");
    expect(() => consumeMeals([a], 3, now)).toThrowError(TicketError);
    try { consumeMeals([a], 3, now); } catch (e) { expect((e as TicketError).code).toBe("NOT_ENOUGH"); expect((e as TicketError).available).toBe(2); }
    expect(() => consumeMeals([], 1, now)).toThrowError("NO_TICKET");
  });
  it("ignores expired tickets", () => {
    const a = purchaseTicket({ ...plan, meals: 5, days: 1 }, now, "a");
    const later = new Date(2026, 0, 12);
    expect(availableMeals([a], now)).toBe(5);
    expect(availableMeals([a], later)).toBe(0);
    expect(() => consumeMeals([a], 1, later)).toThrowError("NO_TICKET");
  });
  it("validates plans", () => {
    expect(validatePlan(plan)).toBe(true);
    expect(validatePlan({ ...plan, meals: 0 })).toBe(false);
    expect(validatePlan({ ...plan, days: 1.5 })).toBe(false);
    expect(validatePlan({ ...plan, name: { ja: "", vi: "x" } })).toBe(false);
    expect(validatePlan({ ...plan, price: -1 })).toBe(false);
  });
});

describe("image + money", () => {
  it("fits within max side keeping ratio, never upscaling", () => {
    expect(fitWithin(4000, 3000, 800)).toEqual({ width: 800, height: 600 });
    expect(fitWithin(3000, 4000, 800)).toEqual({ width: 600, height: 800 });
    expect(fitWithin(400, 300, 800)).toEqual({ width: 400, height: 300 });
  });
  it("estimates data URL bytes", () => {
    expect(dataUrlBytes("data:image/jpeg;base64,QUJD")).toBe(3);
    expect(dataUrlBytes("data:image/jpeg;base64,QUI=")).toBe(2);
  });
  it("formats prices per language", () => {
    expect(formatPrice(45000, "vi")).toBe("45.000₫");
    expect(formatPrice(1400000, "ja")).toBe("1,400,000₫");
    expect(formatPrice(500, "vi")).toBe("500₫");
  });
});
