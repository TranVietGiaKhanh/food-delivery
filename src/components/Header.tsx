import { useState, type ReactNode } from "react";
import { useI18n } from "../i18n/LanguageContext";
import { useAccount, useStore } from "../store/AppContext";
import type { Lang } from "../types";
import { BottomSheet } from "./BottomSheet";
import { useConfirm } from "./ConfirmDialog";
import { useToast } from "./Toast";

export function Header({ title, back, right }: { title: string; back?: string; right?: ReactNode }) {
  const { lang, setLang, t } = useI18n();
  const { user } = useAccount();
  const [accountOpen, setAccountOpen] = useState(false);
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
      {user && (
        <button type="button" className="avatar-btn" aria-label={t("account.title")} onClick={() => setAccountOpen(true)}>
          {user.displayName.slice(0, 1).toUpperCase()}
        </button>
      )}
      {accountOpen && <AccountSheet onClose={() => setAccountOpen(false)} />}
    </header>
  );
}

function AccountSheet({ onClose }: { onClose: () => void }) {
  const { t, date } = useI18n();
  const { user } = useAccount();
  const { dispatch } = useStore();
  const confirm = useConfirm();
  const toast = useToast();
  if (!user) return null;
  const logout = async () => {
    if (!(await confirm(t("account.confirmLogout"), { confirmLabel: t("account.logout") }))) return;
    onClose();
    dispatch({ type: "auth/logout" });
    toast(t("account.loggedOut"));
  };
  return (
    <BottomSheet
      title={t("account.title")}
      onClose={onClose}
      footer={
        <button type="button" className="btn btn-ghost btn-block" onClick={() => void logout()}>
          ↪ {t("account.logout")}
        </button>
      }
    >
      <div className="account">
        <span className="avatar avatar-lg" aria-hidden>
          {user.displayName.slice(0, 1).toUpperCase()}
        </span>
        <div>
          <div className="account-name">{user.displayName}</div>
          <div className="muted small">
            {t("auth.username")}: <b>{user.username}</b>
          </div>
          <div className="muted small">{t("account.since", { date: date(user.createdAt) })}</div>
        </div>
      </div>
    </BottomSheet>
  );
}
