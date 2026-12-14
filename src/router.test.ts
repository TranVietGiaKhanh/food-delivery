import { describe, expect, it } from "vitest";
import { STALLS } from "./data/sampleData";
import { parseRoute, paths } from "./router";
import { newId } from "./utils/id";

describe("router", () => {
  it("parses every path it builds", () => {
    const oid = newId("o");
    expect(parseRoute(paths.stalls())).toEqual({ name: "stalls" });
    expect(parseRoute(paths.stall("pho", "reviews"))).toEqual({ name: "stall", stallId: "pho", tab: "reviews" });
    expect(parseRoute(paths.orders())).toEqual({ name: "orders" });
    expect(parseRoute(paths.review(oid))).toEqual({ name: "review", orderId: oid });
    expect(parseRoute(paths.tickets())).toEqual({ name: "tickets" });
  });
  it("only produces plain #name hashes (letters, digits, hyphens)", () => {
    const oid = newId("o");
    const all = [paths.stalls(), paths.orders(), paths.tickets(), paths.review(oid), ...STALLS.map((s) => paths.stall(s.id, "ingredients"))];
    for (const p of all) expect(p).toMatch(/^#[A-Za-z0-9-]+$/);
    for (const s of STALLS) expect(s.id).toMatch(/^[a-z0-9]+$/);
  });
  it("falls back to stalls and to the menu tab", () => {
    expect(parseRoute("")).toEqual({ name: "stalls" });
    expect(parseRoute("#nope")).toEqual({ name: "stalls" });
    expect(parseRoute("#checkout")).toEqual({ name: "stalls" });
    expect(parseRoute("#done-o-123")).toEqual({ name: "orders" });
    expect(parseRoute("#stall-pho")).toEqual({ name: "stall", stallId: "pho", tab: "menu" });
    expect(parseRoute("#stall-pho-zzz")).toEqual({ name: "stall", stallId: "pho", tab: "menu" });
  });
});
