import { describe, expect, it } from "vitest";
import { DICTS, format } from "./dict";
import { loadLang } from "./LanguageContext";

describe("i18n", () => {
  it("has the same keys in both languages, none empty", () => {
    expect(Object.keys(DICTS.vi).sort()).toEqual(Object.keys(DICTS.ja).sort());
    for (const d of Object.values(DICTS)) for (const v of Object.values(d)) expect(v.trim()).not.toBe("");
  });
  it("uses the same placeholders in both languages", () => {
    const ph = (s: string) => (s.match(/\{\w+\}/g) ?? []).sort().join();
    for (const k of Object.keys(DICTS.ja) as (keyof typeof DICTS.ja)[]) expect(ph(DICTS.vi[k])).toBe(ph(DICTS.ja[k]));
  });
  it("formats placeholders", () => {
    expect(format("{a} / {b} {c}", { a: 1, b: "x" })).toBe("1 / x {c}");
  });
  it("restores the saved language, defaulting to ja", () => {
    expect(loadLang({ getItem: () => "vi" })).toBe("vi");
    expect(loadLang({ getItem: () => null })).toBe("ja");
    expect(loadLang({ getItem: () => "en" })).toBe("ja");
    expect(loadLang({ getItem: () => { throw new Error("denied"); } })).toBe("ja");
  });
});
