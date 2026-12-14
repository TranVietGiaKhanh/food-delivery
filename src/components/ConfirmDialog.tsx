import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useI18n } from "../i18n/LanguageContext";

interface Request {
  message: string;
  confirmLabel?: string;
  danger?: boolean;
  resolve: (ok: boolean) => void;
}

type Confirm = (message: string, opts?: { confirmLabel?: string; danger?: boolean }) => Promise<boolean>;

const Ctx = createContext<Confirm>(async () => false);

/** Hộp xác nhận trong trang (thay cho window.confirm, vốn bị chặn trong khung nhúng và xấu trên điện thoại). */
export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [req, setReq] = useState<Request | null>(null);
  const { t } = useI18n();
  const okRef = useRef<HTMLButtonElement>(null);

  const confirm = useCallback<Confirm>(
    (message, opts) =>
      new Promise<boolean>((resolve) => {
        setReq((prev) => {
          prev?.resolve(false);
          return { message, ...opts, resolve };
        });
      }),
    [],
  );

  const close = (ok: boolean) => {
    req?.resolve(ok);
    setReq(null);
  };

  useEffect(() => {
    if (!req) return;
    okRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        req.resolve(false);
        setReq(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [req]);

  return (
    <Ctx.Provider value={confirm}>
      {children}
      {req && (
        <div className="dialog-backdrop" onClick={() => close(false)}>
          <div className="dialog" role="alertdialog" aria-modal="true" aria-describedby="dialog-msg" onClick={(e) => e.stopPropagation()}>
            <p id="dialog-msg">{req.message}</p>
            <div className="row-end">
              <button type="button" className="btn btn-ghost" onClick={() => close(false)}>
                {t("common.cancel")}
              </button>
              <button type="button" ref={okRef} className={`btn ${req.danger ? "btn-danger" : ""}`} onClick={() => close(true)}>
                {req.confirmLabel ?? t("common.ok")}
              </button>
            </div>
          </div>
        </div>
      )}
    </Ctx.Provider>
  );
}

export const useConfirm = () => useContext(Ctx);
