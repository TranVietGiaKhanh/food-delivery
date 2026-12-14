import { describe, expect, it } from "vitest";
import { parseRoute, paths } from "./router";

describe("router", () => {
  it("parses every path it builds", () => {
    expect(parseRoute(paths.stalls())).toEqual({ name: "stalls" });
    expect(parseRoute(paths.stall("pho", "reviews"))).toEqual({ name: "stall", stallId: "pho", tab: "reviews" });
    expect(parseRoute(paths.checkout())).toEqual({ name: "checkout" });
    expect(parseRoute(paths.orderComplete("o 1"))).toEqual({ name: "orderComplete", orderId: "o 1" });
    expect(parseRoute(paths.orders())).toEqual({ name: "orders" });
    expect(parseRoute(paths.review("x"))).toEqual({ name: "review", orderId: "x" });
    expect(parseRoute(paths.tickets())).toEqual({ name: "tickets" });
  });
  it("falls back to stalls and to the menu tab", () => {
    expect(parseRoute("")).toEqual({ name: "stalls" });
    expect(parseRoute("#/nope")).toEqual({ name: "stalls" });
    expect(parseRoute("#/stall/pho/zzz")).toEqual({ name: "stall", stallId: "pho", tab: "menu" });
  });
});
