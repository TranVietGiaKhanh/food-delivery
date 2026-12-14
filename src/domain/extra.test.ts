import { describe, expect, it } from "vitest";
import type { Order } from "../types";
import { viewerCount } from "./camera";
import { generatePickupSlots, SLOT_CAPACITY, simulatedBooked, slotRemaining } from "./pickup";
import { DEFAULT_TICKET_PLANS } from "../data/sampleData";
import { planPerMeal, planSavings, REFERENCE_MEAL_PRICE } from "./tickets";

describe("camera viewers", () => {
  it("is positive and stable within a moment", () => {
    const now = new Date(2026, 0, 1, 12);
    expect(viewerCount("pho", now)).toBeGreaterThan(0);
    expect(viewerCount("pho", now)).toBe(viewerCount("pho", new Date(now)));
  });
});

describe("slot capacity", () => {
  const slots = generatePickupSlots(new Date(2026, 0, 1, 7, 0), 0, 96);
  it("is deterministic and within capacity, with some full slots", () => {
    const booked = slots.map((s) => simulatedBooked("pho", s));
    expect(booked).toEqual(slots.map((s) => simulatedBooked("pho", s)));
    booked.forEach((b) => expect(b).toBeGreaterThanOrEqual(0));
    booked.forEach((b) => expect(b).toBeLessThanOrEqual(SLOT_CAPACITY));
    expect(booked.filter((b) => b === SLOT_CAPACITY).length).toBeGreaterThan(0);
    expect(booked.filter((b) => b < SLOT_CAPACITY).length).toBeGreaterThan(0);
  });
  it("subtracts this device's orders for the same stall and slot", () => {
    const slot = slots.find((s) => slotRemaining("pho", s, []) >= 3)!;
    const before = slotRemaining("pho", slot, []);
    const o = { stallId: "pho", pickupSlot: slot.toISOString(), lines: [{ qty: 2 }] } as Order;
    expect(slotRemaining("pho", slot, [o])).toBe(before - 2);
    expect(slotRemaining("comtam", slot, [o])).toBe(slotRemaining("comtam", slot, []));
    expect(slotRemaining("pho", slot, [o, o, o, o, o, o, o])).toBe(0);
  });
});

describe("plan pricing", () => {
  it("shows per-meal price and savings against buying single meals", () => {
    const [week, month] = DEFAULT_TICKET_PLANS;
    expect(planPerMeal(week)).toBe(38000);
    expect(planSavings(week)).toBe(week.meals * REFERENCE_MEAL_PRICE - week.price);
    expect(planSavings(month)).toBe(400000);
    expect(planSavings({ ...week, price: 10_000_000 })).toBe(0);
  });
});
