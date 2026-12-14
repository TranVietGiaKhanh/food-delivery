import { describe, expect, it } from "vitest";
import type { Order, Review, User } from "../types";
import { DEMO_USER } from "../data/sampleData";
import { allOrders, currentUser, initialState, reducer, userData, type AppState } from "./state";
import { isStorageAvailable, LEGACY_STATE_KEY, loadState, saveState, STATE_STORAGE_KEY } from "./storage";

const order: Order = {
  id: "o1", stallId: "pho", code: "A123", lines: [], total: 0, pickupSlot: "2026-01-01T12:00:00Z",
  payment: "onPickup", ticketUsage: [], createdAt: "2026-01-01T11:00:00Z",
};
const review: Review = { id: "r1", stallId: "pho", orderId: "o1", reviewer: "Khanh", createdAt: "x", scores: { price: 5, taste: 5, look: 5, hygiene: 5 } };
const bob: User = { id: "u-bob", username: "bob", displayName: "Bob", salt: "s", passwordHash: "h", createdAt: "x" };
const login = (s: AppState, id = DEMO_USER.id) => reducer(s, { type: "auth/login", userId: id });

describe("reducer", () => {
  it("ignores user actions when nobody is logged in", () => {
    const s = reducer(initialState, { type: "cart/add", stallId: "pho", itemId: "pho-bo" });
    expect(s).toBe(initialState);
  });
  it("places an order for the logged-in account and clears its cart", () => {
    let s = login(initialState);
    s = reducer(s, { type: "cart/add", stallId: "pho", itemId: "pho-bo" });
    s = reducer(s, { type: "order/placed", order, tickets: [] });
    expect(userData(s).cart.lines).toHaveLength(0);
    expect(userData(s).orders).toHaveLength(1);
  });
  it("keeps each account's data separate", () => {
    let s = login(initialState);
    s = reducer(s, { type: "order/placed", order, tickets: [] });
    s = reducer(s, { type: "auth/registered", user: bob });
    expect(currentUser(s)?.username).toBe("bob");
    expect(userData(s).orders).toHaveLength(0);
    expect(allOrders(s)).toHaveLength(1);
    s = reducer(s, { type: "auth/logout" });
    expect(currentUser(s)).toBeNull();
    expect(userData(s).orders).toHaveLength(0);
    s = login(s);
    expect(userData(s).orders).toHaveLength(1);
  });
  it("rejects duplicate usernames and unknown logins", () => {
    let s = reducer(initialState, { type: "auth/registered", user: bob });
    expect(reducer(s, { type: "auth/registered", user: { ...bob, id: "u-other" } })).toBe(s);
    s = reducer(s, { type: "auth/logout" });
    expect(reducer(s, { type: "auth/login", userId: "nope" }).session).toBeNull();
  });
  it("only accepts a review for the user's own picked-up order, once", () => {
    let s = login(initialState);
    s = reducer(s, { type: "order/placed", order, tickets: [] });
    expect(reducer(s, { type: "review/add", review }).reviews).toHaveLength(0);
    s = reducer(s, { type: "order/pickedUp", orderId: "o1", at: "2026-01-01T12:05:00Z" });
    const other = login(reducer(s, { type: "auth/registered", user: bob }), bob.id);
    expect(reducer(other, { type: "review/add", review }).reviews).toHaveLength(0);
    s = reducer(s, { type: "review/add", review });
    expect(s.reviews).toHaveLength(1);
    expect(s.reviews[0].userId).toBe(DEMO_USER.id);
    expect(userData(s).orders[0].reviewId).toBe("r1");
    expect(reducer(s, { type: "review/add", review: { ...review, id: "r2" } }).reviews).toHaveLength(1);
  });
  it("does not overwrite pickedUpAt", () => {
    let s = login(initialState);
    s = reducer(s, { type: "order/placed", order, tickets: [] });
    s = reducer(s, { type: "order/pickedUp", orderId: "o1", at: "a" });
    s = reducer(s, { type: "order/pickedUp", orderId: "o1", at: "b" });
    expect(userData(s).orders[0].pickedUpAt).toBe("a");
  });
  it("adds plans and resets demo data but keeps accounts", () => {
    let s = login(reducer(initialState, { type: "auth/registered", user: bob }), bob.id);
    s = reducer(s, { type: "plan/add", plan: { id: "p3", name: { ja: "a", vi: "b" }, meals: 5, days: 5, price: 100000 } });
    expect(s.plans).toHaveLength(3);
    s = reducer(s, { type: "order/placed", order, tickets: [] });
    s = reducer(s, { type: "demo/reset" });
    expect(s.plans).toHaveLength(2);
    expect(s.users).toHaveLength(2);
    expect(s.session).toBe(bob.id);
    expect(allOrders(s)).toHaveLength(0);
  });
});

describe("storage", () => {
  const memory = () => {
    const mem = new Map<string, string>();
    return { mem, st: { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v) } };
  };
  it("round-trips state", () => {
    const { st } = memory();
    let s = login(reducer(initialState, { type: "auth/registered", user: bob }), bob.id);
    s = reducer(s, { type: "order/placed", order, tickets: [] });
    expect(saveState(s, st)).toBe(true);
    expect(loadState(st)).toEqual(s);
  });
  it("migrates data saved before accounts existed into the demo account", () => {
    const { mem, st } = memory();
    mem.set(LEGACY_STATE_KEY, JSON.stringify({ cart: { stallId: null, lines: [] }, orders: [order], reviews: [review], tickets: [], plans: [], userName: "x" }));
    const s = loadState(st);
    expect(s.session).toBeNull();
    expect(s.data[DEMO_USER.id].orders).toEqual([order]);
    expect(s.reviews).toEqual([review]);
    expect(s.plans).toEqual(initialState.plans);
  });
  it("always keeps the demo account and drops invalid sessions", () => {
    const { mem, st } = memory();
    mem.set(STATE_STORAGE_KEY, JSON.stringify({ users: [bob, { junk: 1 }], session: "ghost", data: { [bob.id]: { orders: "bad" }, ghost: {} } }));
    const s = loadState(st);
    expect(s.users.map((u) => u.id)).toEqual([DEMO_USER.id, bob.id]);
    expect(s.session).toBeNull();
    expect(s.data[bob.id].orders).toEqual([]);
    expect(s.data.ghost).toBeUndefined();
  });
  it("falls back on corrupt data and reports quota errors", () => {
    expect(loadState({ getItem: () => "{oops" })).toEqual(initialState);
    expect(saveState(initialState, { setItem: () => { throw new Error("QuotaExceeded"); } })).toBe(false);
    expect(isStorageAvailable(undefined)).toBe(false);
    expect(isStorageAvailable({ setItem: () => { throw new Error("SecurityError"); }, removeItem: () => {} })).toBe(false);
    expect(isStorageAvailable({ setItem: () => {}, removeItem: () => {} })).toBe(true);
  });
});
