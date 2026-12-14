import type { User } from "../types";
import { sha256Hex } from "./sha256";

/**
 * Tài khoản lưu trong trình duyệt (bản MVP chưa có máy chủ). Mật khẩu không lưu dạng chữ:
 * chỉ lưu muối + băm lặp. Đây là bảo vệ cơ bản cho bản demo, chưa phải bảo mật thật.
 */
export const HASH_ROUNDS = 2000;

export type AuthErrorCode =
  | "USERNAME_INVALID"
  | "USERNAME_TAKEN"
  | "DISPLAY_NAME_REQUIRED"
  | "PASSWORD_SHORT"
  | "PASSWORD_MISMATCH"
  | "LOGIN_FAILED";

export const USERNAME_RE = /^[a-z0-9._]{3,20}$/;
export const MIN_PASSWORD = 6;

export const normalizeUsername = (u: string) => u.trim().toLowerCase();

export function hashPassword(password: string, salt: string, rounds = HASH_ROUNDS): string {
  let h = sha256Hex(`${salt}:${password}`);
  for (let i = 0; i < rounds; i++) h = sha256Hex(h + salt);
  return h;
}

export function randomSalt(): string {
  const bytes = new Uint8Array(16);
  try {
    crypto.getRandomValues(bytes);
  } catch {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

export interface RegisterInput {
  username: string;
  displayName: string;
  password: string;
  confirm: string;
}

/** Kiểm tra form đăng ký; trả về mã lỗi đầu tiên hoặc null nếu hợp lệ. */
export function validateRegistration(input: RegisterInput, users: User[]): AuthErrorCode | null {
  const username = normalizeUsername(input.username);
  if (!USERNAME_RE.test(username)) return "USERNAME_INVALID";
  if (users.some((u) => u.username === username)) return "USERNAME_TAKEN";
  const name = input.displayName.trim();
  if (name.length < 1 || name.length > 30) return "DISPLAY_NAME_REQUIRED";
  if (input.password.length < MIN_PASSWORD) return "PASSWORD_SHORT";
  if (input.password !== input.confirm) return "PASSWORD_MISMATCH";
  return null;
}

export function createUser(input: RegisterInput, id: string, now: Date, salt = randomSalt()): User {
  return {
    id,
    username: normalizeUsername(input.username),
    displayName: input.displayName.trim(),
    salt,
    passwordHash: hashPassword(input.password, salt),
    createdAt: now.toISOString(),
  };
}

/** Đăng nhập: trả về tài khoản nếu đúng tên đăng nhập và mật khẩu. */
export function verifyLogin(users: User[], username: string, password: string): User | null {
  const u = users.find((x) => x.username === normalizeUsername(username));
  if (!u) return null;
  return hashPassword(password, u.salt) === u.passwordHash ? u : null;
}
