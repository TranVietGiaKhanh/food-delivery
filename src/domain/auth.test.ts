import { describe, expect, it } from "vitest";
import { DEMO_CREDENTIALS, DEMO_USER } from "../data/sampleData";
import { createUser, hashPassword, randomSalt, validateRegistration, verifyLogin } from "./auth";
import { sha256Hex } from "./sha256";

const ok = { username: "Khanh_01", displayName: " Khánh ", password: "secret1", confirm: "secret1" };

describe("sha256", () => {
  it("matches the published test vectors (FIPS 180-2)", () => {
    expect(sha256Hex("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
    expect(sha256Hex("")).toBe("e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855");
    expect(sha256Hex("abcdbcdecdefdefgefghfghighijhijkijkljklmklmnlmnomnopnopq")).toBe("248d6a61d20638b8e5c026930c3e6039a33ce45964ff2167f6ecedd419db06c1");
    expect(sha256Hex("a".repeat(1_000_000))).toBe("cdc76e5c9914fb9281a1c7e284d73e67f1809a48a497200e046d39ccc7112cd0");
  });
});

describe("auth", () => {
  it("validates registration", () => {
    expect(validateRegistration(ok, [])).toBeNull();
    expect(validateRegistration({ ...ok, username: "ab" }, [])).toBe("USERNAME_INVALID");
    expect(validateRegistration({ ...ok, username: "có dấu" }, [])).toBe("USERNAME_INVALID");
    expect(validateRegistration({ ...ok, username: "DEMO" }, [DEMO_USER])).toBe("USERNAME_TAKEN");
    expect(validateRegistration({ ...ok, displayName: "  " }, [])).toBe("DISPLAY_NAME_REQUIRED");
    expect(validateRegistration({ ...ok, password: "12345", confirm: "12345" }, [])).toBe("PASSWORD_SHORT");
    expect(validateRegistration({ ...ok, confirm: "secret2" }, [])).toBe("PASSWORD_MISMATCH");
  });
  it("creates a user without storing the password, then logs in", () => {
    const u = createUser(ok, "u-1", new Date("2026-12-14T00:00:00Z"), "abcd");
    expect(u).toMatchObject({ id: "u-1", username: "khanh_01", displayName: "Khánh" });
    expect(JSON.stringify(u)).not.toContain("secret1");
    expect(verifyLogin([u], "KHANH_01 ", "secret1")).toBe(u);
    expect(verifyLogin([u], "khanh_01", "wrong")).toBeNull();
    expect(verifyLogin([u], "nobody", "secret1")).toBeNull();
  });
  it("uses different salts so equal passwords hash differently", () => {
    expect(randomSalt()).not.toBe(randomSalt());
    expect(hashPassword("same", randomSalt())).not.toBe(hashPassword("same", randomSalt()));
  });
  it("the built-in demo account accepts its documented password", () => {
    expect(verifyLogin([DEMO_USER], DEMO_CREDENTIALS.username, DEMO_CREDENTIALS.password)).toBe(DEMO_USER);
    expect(verifyLogin([DEMO_USER], "demo", "demo12345")).toBeNull();
  });
});
