import { afterEach, describe, expect, it } from "vitest";
import { safeLocalStorage } from "./safeStorage";
import { isStorageAvailable, loadState, saveState } from "../store/storage";
import { initialState } from "../store/state";
import { loadLang } from "../i18n/LanguageContext";

const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");

afterEach(() => {
  if (original) Object.defineProperty(globalThis, "localStorage", original);
  else delete (globalThis as { localStorage?: unknown }).localStorage;
});

describe("blocked localStorage (getter throws)", () => {
  it("never throws and falls back to defaults", () => {
    Object.defineProperty(globalThis, "localStorage", { configurable: true, get() { throw new Error("SecurityError"); } });
    expect(safeLocalStorage()).toBeUndefined();
    expect(isStorageAvailable()).toBe(false);
    expect(loadState()).toEqual(initialState);
    expect(loadLang()).toBe("ja");
    expect(() => saveState(initialState)).not.toThrow();
  });
});
