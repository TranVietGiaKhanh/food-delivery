import { initialState, type AppState } from "./state";

export const STATE_STORAGE_KEY = "fd.state.v1";

type ReadStorage = Pick<Storage, "getItem">;
type WriteStorage = Pick<Storage, "setItem">;

const isArr = Array.isArray;

/** Đọc dữ liệu đã lưu; dữ liệu hỏng hoặc thiếu thì dùng giá trị mặc định cho từng phần. */
export function loadState(storage: ReadStorage | undefined = globalThis.localStorage): AppState {
  try {
    const raw = storage?.getItem(STATE_STORAGE_KEY);
    if (!raw) return initialState;
    const s = JSON.parse(raw) as Partial<AppState>;
    return {
      cart: s.cart && isArr(s.cart.lines) ? s.cart : initialState.cart,
      orders: isArr(s.orders) ? s.orders : [],
      reviews: isArr(s.reviews) ? s.reviews : [],
      tickets: isArr(s.tickets) ? s.tickets : [],
      plans: isArr(s.plans) && s.plans.length ? s.plans : initialState.plans,
      userName: typeof s.userName === "string" ? s.userName : "",
    };
  } catch {
    return initialState;
  }
}

/** Lưu dữ liệu; trả về false nếu trình duyệt từ chối (ví dụ vượt dung lượng). */
export function saveState(state: AppState, storage: WriteStorage | undefined = globalThis.localStorage): boolean {
  try {
    storage?.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}
