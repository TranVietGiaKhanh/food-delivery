import { createContext, useContext, useEffect, useReducer, useRef, useState, type Dispatch, type ReactNode } from "react";
import { allOrders, currentUser, reducer, userData, type Action, type AppState, type UserData } from "./state";
import type { Order, User } from "../types";
import { isStorageAvailable, loadState, saveState } from "./storage";

interface Store {
  state: AppState;
  dispatch: Dispatch<Action>;
  /** Thời điểm hiện tại, cập nhật mỗi giây (dùng cho trạng thái đơn tự chạy). */
  now: Date;
  /** Lưu thất bại dù trình duyệt có cho lưu (thường do đầy bộ nhớ). */
  storageError: boolean;
  /** false: trình duyệt chặn localStorage, dữ liệu chỉ nằm trong phiên này. */
  storageAvailable: boolean;
}

const Ctx = createContext<Store | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, () => loadState());
  const [now, setNow] = useState(() => new Date());
  const [storageError, setStorageError] = useState(false);
  const [storageAvailable] = useState(() => isStorageAvailable());
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (storageAvailable) setStorageError(!saveState(state));
  }, [state, storageAvailable]);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  return <Ctx.Provider value={{ state, dispatch, now, storageError, storageAvailable }}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used inside AppProvider");
  return v;
}

/** Tài khoản đang đăng nhập và dữ liệu của nó. */
export function useAccount(): { user: User | null; data: UserData; allOrders: Order[] } {
  const { state } = useStore();
  return { user: currentUser(state), data: userData(state), allOrders: allOrders(state) };
}
