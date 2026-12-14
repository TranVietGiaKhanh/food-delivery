import { describe, expect, it } from "vitest";
import { STALLS } from "../data/sampleData";
import { addToCart, EMPTY_CART, setQty } from "./cart";
import { buildOrder, CheckoutError } from "./checkout";
import { generatePickupSlots, slotRemaining } from "./pickup";
import { purchaseTicket, TicketError } from "./tickets";
import { DEFAULT_TICKET_PLANS } from "../data/sampleData";

const stall = STALLS[0];
const now = new Date(2026, 0, 10, 11, 0);
const allSlots = generatePickupSlots(now, stall.prepMinutes, 48);
const slot = allSlots.find((s) => slotRemaining(stall.id, s, []) >= 3)!.toISOString();
const fullSlot = allSlots.find((s) => slotRemaining(stall.id, s, []) === 0)!.toISOString();
let cart = addToCart(EMPTY_CART, stall.id, stall.menu[0].id);
cart = setQty(cart, stall.menu[0].id, 2);
const base = { cart, stall, pickupSlot: slot, payment: "onPickup" as const, orders: [], tickets: [], now, id: "o1" };

describe("buildOrder", () => {
  it("creates an order paid on pickup", () => {
    const { order, tickets } = buildOrder(base);
    expect(order.total).toBe(stall.menu[0].price * 2);
    expect(order.code).toMatch(/^A\d{3}$/);
    expect(order.ticketUsage).toEqual([]);
    expect(tickets).toEqual([]);
  });
  it("deducts meals when paying with a ticket", () => {
    const t = purchaseTicket(DEFAULT_TICKET_PLANS[0], now, "t1");
    const { order, tickets } = buildOrder({ ...base, payment: "ticket", tickets: [t] });
    expect(order.ticketUsage).toEqual([{ ticketId: "t1", meals: 2 }]);
    expect(tickets[0].remaining).toBe(t.remaining - 2);
  });
  it("rejects when tickets are insufficient", () => {
    const t = purchaseTicket({ ...DEFAULT_TICKET_PLANS[0], meals: 1 }, now, "t1");
    expect(() => buildOrder({ ...base, payment: "ticket", tickets: [t] })).toThrowError(TicketError);
  });
  it("rejects a full slot", () => {
    expect(() => buildOrder({ ...base, pickupSlot: fullSlot })).toThrowError("SLOT_FULL");
  });
  it("rejects empty cart, missing or passed slot", () => {
    expect(() => buildOrder({ ...base, cart: EMPTY_CART })).toThrowError(CheckoutError);
    expect(() => buildOrder({ ...base, pickupSlot: null })).toThrowError("NO_SLOT");
    expect(() => buildOrder({ ...base, now: new Date(new Date(slot).getTime()) })).toThrowError("SLOT_PASSED");
  });
});
