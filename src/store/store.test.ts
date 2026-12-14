import { describe, expect, it } from "vitest";
import type { Order, Review } from "../types";
import { initialState, reducer } from "./state";
import { isStorageAvailable, loadState, saveState, STATE_STORAGE_KEY } from "./storage";

const order: Order = {
  id: "o1", stallId: "pho", code: "A123", lines: [], total: 0, pickupSlot: "2026-01-01T12:00:00Z",
  payment: "onPickup", ticketUsage: [], createdAt: "2026-01-01T11:00:00Z",
};
const review: Review = { id: "r1", stallId: "pho", orderId: "o1", reviewer: "Khanh", createdAt: "x", scores: { price: 5, taste: 5, look: 5, hygiene: 5 } };

describe("reducer", () => {
  it("places an order and clears the cart", () => {
    let s = reducer(initialState, { type: "cart/add", stallId: "pho", itemId: "pho-bo" });
    s = reducer(s, { type: "order/placed", order, tickets: [] });
    expect(s.cart.lines).toHaveLength(0);
    expect(s.orders).toHaveLength(1);
  });
  it("only accepts a review for a picked-up order, once", () => {
    let s = reducer(initialState, { type: "order/placed", order, tickets: [] });
    expect(reducer(s, { type: "review/add", review }).reviews).toHaveLength(0);
    s = reducer(s, { type: "order/pickedUp", orderId: "o1", at: "2026-01-01T12:05:00Z" });
    s = reducer(s, { type: "review/add", review });
    expect(s.reviews).toHaveLength(1);
    expect(s.orders[0].reviewId).toBe("r1");
    expect(s.userName).toBe("Khanh");
    s = reducer(s, { type: "review/add", review: { ...review, id: "r2" } });
    expect(s.reviews).toHaveLength(1);
  });
  it("does not overwrite pickedUpAt", () => {
    let s = reducer(initialState, { type: "order/placed", order, tickets: [] });
    s = reducer(s, { type: "order/pickedUp", orderId: "o1", at: "a" });
    s = reducer(s, { type: "order/pickedUp", orderId: "o1", at: "b" });
    expect(s.orders[0].pickedUpAt).toBe("a");
  });
});

describe("storage", () => {
  it("round-trips state", () => {
    const mem = new Map<string, string>();
    const st = { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) };
    const s = reducer(initialState, { type: "order/placed", order, tickets: [] });
    expect(saveState(s, st)).toBe(true);
    expect(loadState(st)).toEqual(s);
  });
  it("falls back on corrupt data and reports quota errors", () => {
    expect(loadState({ getItem: () => "{oops" })).toEqual(initialState);
    expect(loadState({ getItem: () => JSON.stringify({ orders: "x" }) }).orders).toEqual([]);
    expect(saveState(initialState, { setItem: () => { throw new Error("QuotaExceeded"); } })).toBe(false);
    expect(STATE_STORAGE_KEY).toBe("fd.state.v1");
    expect(isStorageAvailable(undefined)).toBe(false);
    expect(isStorageAvailable({ setItem: () => { throw new Error("SecurityError"); }, removeItem: () => {} })).toBe(false);
    expect(isStorageAvailable({ setItem: () => {}, removeItem: () => {} })).toBe(true);
  });
});
