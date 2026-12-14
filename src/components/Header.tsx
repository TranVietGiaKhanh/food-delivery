import type { ReactNode } from "react";
import { useI18n } from "../i18n/LanguageContext";
import type { Lang } from "../types";

export function Header({ title, back, right }: { title: string; back?: string; right?: ReactNode }) {
  const { lang, setLang, t } = useI18n();
  return (
    <header className="header">
      {back ? (
        <a className="header-back" href={back} aria-label={t("common.back")}>
          ‹
        </a>
      ) : (
        <span className="header-logo" aria-hidden>
          🍱
        </span>
      )}
      <h1 className="header-title">{title}</h1>
      {right}
      <div className="lang-toggle" role="group" aria-label={t("lang.label")}>
        {(["ja", "vi"] as Lang[]).map((l) => (
          <button key={l} type="button" className={l === lang ? "active" : ""} aria-pressed={l === lang} onClick={() => setLang(l)}>
            {l.toUpperCase()}
          </button>
        ))}
      </div>
    </header>
  );
}
