import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Lang, Text } from "../types";
import { DICTS, format, type DictKey } from "./dict";
import { formatPrice } from "../domain/money";
import { safeLocalStorage } from "../utils/safeStorage";

export const LANG_STORAGE_KEY = "fd.lang";

/** Đọc ngôn ngữ đã lưu (sửa lỗi "mở lại app bị về tiếng Nhật"). Mặc định: tiếng Nhật. */
export function loadLang(storage: Pick<Storage, "getItem"> | undefined = safeLocalStorage()): Lang {
  try {
    const v = storage?.getItem(LANG_STORAGE_KEY);
    return v === "vi" || v === "ja" ? v : "ja";
  } catch {
    return "ja";
  }
}

export interface I18n {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (key: DictKey, vars?: Record<string, string | number>) => string;
  tx: (text: Text) => string;
  price: (n: number) => string;
  date: (iso: string | Date) => string;
  time: (iso: string | Date) => string;
}

const Ctx = createContext<I18n | null>(null);

const pad = (n: number) => String(n).padStart(2, "0");

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => loadLang());

  const setLang = useCallback((l: Lang) => {
    setLangState(l);
    try {
      safeLocalStorage()?.setItem(LANG_STORAGE_KEY, l);
    } catch {
      /* chế độ riêng tư: bỏ qua */
    }
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = DICTS[lang].appName;
  }, [lang]);

  const value = useMemo<I18n>(() => {
    const dict = DICTS[lang];
    return {
      lang,
      setLang,
      t: (key, vars) => format(dict[key], vars),
      tx: (text) => text[lang],
      price: (n) => formatPrice(n, lang),
      date: (v) => {
        const d = new Date(v);
        return lang === "ja" ? `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())}` : `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
      },
      time: (v) => {
        const d = new Date(v);
        return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
      },
    };
  }, [lang, setLang]);

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useI18n(): I18n {
  const v = useContext(Ctx);
  if (!v) throw new Error("useI18n must be used inside LanguageProvider");
  return v;
}
