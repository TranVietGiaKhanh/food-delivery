import { DEMO_USER } from "../data/sampleData";
import type { User } from "../types";
import { safeLocalStorage } from "../utils/safeStorage";
import { initialState, type AppState, type UserData } from "./state";

export const STATE_STORAGE_KEY = "fd.state.v2";
/** Dữ liệu của bản trước (chưa có tài khoản): chuyển sang tài khoản demo. */
export const LEGACY_STATE_KEY = "fd.state.v1";

type ReadStorage = Pick<Storage, "getItem">;
type WriteStorage = Pick<Storage, "setItem">;

const isArr = Array.isArray;
const isObj = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !isArr(v);

function toUserData(v: unknown): UserData {
  const d = isObj(v) ? v : {};
  const cart = isObj(d.cart) && isArr(d.cart.lines) ? (d.cart as unknown as UserData["cart"]) : { stallId: null, lines: [] };
  return { cart, orders: isArr(d.orders) ? (d.orders as UserData["orders"]) : [], tickets: isArr(d.tickets) ? (d.tickets as UserData["tickets"]) : [] };
}

const isUser = (u: unknown): u is User =>
  isObj(u) && typeof u.id === "string" && typeof u.username === "string" && typeof u.salt === "string" && typeof u.passwordHash === "string";

/** Đọc dữ liệu đã lưu; dữ liệu hỏng hoặc thiếu thì dùng giá trị mặc định cho từng phần. */
export function loadState(storage: ReadStorage | undefined = safeLocalStorage()): AppState {
  try {
    const raw = storage?.getItem(STATE_STORAGE_KEY);
    if (raw) {
      const s = JSON.parse(raw) as Record<string, unknown>;
      const users = (isArr(s.users) ? s.users.filter(isUser) : []) as User[];
      if (!users.some((u) => u.id === DEMO_USER.id)) users.unshift(DEMO_USER);
      const data: AppState["data"] = {};
      if (isObj(s.data)) for (const [id, d] of Object.entries(s.data)) if (users.some((u) => u.id === id)) data[id] = toUserData(d);
      const session = typeof s.session === "string" && users.some((u) => u.id === s.session) ? s.session : null;
      return {
        users,
        session,
        data,
        reviews: isArr(s.reviews) ? (s.reviews as AppState["reviews"]) : [],
        plans: isArr(s.plans) && s.plans.length ? (s.plans as AppState["plans"]) : initialState.plans,
      };
    }
    const legacy = storage?.getItem(LEGACY_STATE_KEY);
    if (legacy) {
      const s = JSON.parse(legacy) as Record<string, unknown>;
      return {
        ...initialState,
        data: { [DEMO_USER.id]: toUserData(s) },
        reviews: isArr(s.reviews) ? (s.reviews as AppState["reviews"]) : [],
        plans: isArr(s.plans) && s.plans.length ? (s.plans as AppState["plans"]) : initialState.plans,
      };
    }
  } catch {
    /* dữ liệu hỏng: dùng mặc định */
  }
  return initialState;
}

/** Trình duyệt có cho ghi localStorage không (khung nhúng hoặc chế độ riêng tư có thể chặn). */
export function isStorageAvailable(storage: Pick<Storage, "setItem" | "removeItem"> | undefined = safeLocalStorage()): boolean {
  try {
    if (!storage) return false;
    storage.setItem("fd.probe", "1");
    storage.removeItem("fd.probe");
    return true;
  } catch {
    return false;
  }
}

/** Lưu dữ liệu; trả về false nếu trình duyệt từ chối (ví dụ vượt dung lượng). */
export function saveState(state: AppState, storage: WriteStorage | undefined = safeLocalStorage()): boolean {
  try {
    storage?.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
