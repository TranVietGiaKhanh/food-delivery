import { createContext, useContext, useEffect, useReducer, useRef, useState, type Dispatch, type ReactNode } from "react";
import { reducer, type Action, type AppState } from "./state";
import { loadState, saveState } from "./storage";

interface Store {
  state: AppState;
  dispatch: Dispatch<Action>;
  /** Thời điểm hiện tại, cập nhật mỗi giây (dùng cho trạng thái đơn tự chạy). */
  now: Date;
  storageError: boolean;
}

const Ctx = createContext<Store | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, () => loadState());
  const [now, setNow] = useState(() => new Date());
  const [storageError, setStorageError] = useState(false);
  const first = useRef(true);

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setStorageError(!saveState(state));
  }, [state]);

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  return <Ctx.Provider value={{ state, dispatch, now, storageError }}>{children}</Ctx.Provider>;
}

export function useStore(): Store {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be used inside AppProvider");
  return v;
}
