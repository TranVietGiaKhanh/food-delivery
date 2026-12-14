import { useState, type FormEvent } from "react";
import { Header } from "../components/Header";
import { useToast } from "../components/Toast";
import { DEMO_CREDENTIALS } from "../data/sampleData";
import { createUser, MIN_PASSWORD, validateRegistration, verifyLogin, type AuthErrorCode } from "../domain/auth";
import { useI18n } from "../i18n/LanguageContext";
import { useStore } from "../store/AppContext";
import { newId } from "../utils/id";

type Mode = "login" | "register";

/** Màn hình đăng nhập / đăng ký (hiện khi chưa đăng nhập). */
export function AuthScreen() {
  const { t } = useI18n();
  const { state, dispatch } = useStore();
  const toast = useToast();
  const [mode, setMode] = useState<Mode>("login");
  const [form, setForm] = useState({ username: "", displayName: "", password: "", confirm: "" });
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState<AuthErrorCode | null>(null);
  const [busy, setBusy] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setError(null);
  };
  const switchMode = (m: Mode) => {
    setMode(m);
    setError(null);
    setForm((f) => ({ ...f, password: "", confirm: "" }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    // Băm mật khẩu mất vài chục ms: nhường một nhịp để nút kịp hiện trạng thái bận.
    setTimeout(() => {
      try {
        if (mode === "login") {
          const user = verifyLogin(state.users, form.username, form.password);
          if (!user) return setError("LOGIN_FAILED");
          dispatch({ type: "auth/login", userId: user.id });
          toast(t("auth.welcome", { name: user.displayName }), "success");
        } else {
          const err = validateRegistration(form, state.users);
          if (err) return setError(err);
          const user = createUser(form, newId("u"), new Date());
          dispatch({ type: "auth/registered", user });
          toast(t("auth.registered", { name: user.displayName }), "success");
        }
      } finally {
        setBusy(false);
      }
    }, 30);
  };

  const pwType = showPw ? "text" : "password";
  return (
    <>
      <Header title={mode === "login" ? t("auth.login") : t("auth.register")} />
      <main className="screen auth">
        <div className="auth-hero">
          <div className="auth-logo" aria-hidden>
            🍱
          </div>
          <h2>{t("appName")}</h2>
          <p className="muted">{t("auth.tagline")}</p>
        </div>

        <div className="seg" role="tablist">
          {(["login", "register"] as Mode[]).map((m) => (
            <a
              key={m}
              href={`#${m}`}
              role="tab"
              aria-selected={mode === m}
              className={mode === m ? "active" : ""}
              onClick={(e) => {
                e.preventDefault();
                switchMode(m);
              }}
            >
              {t(`auth.${m}`)}
            </a>
          ))}
        </div>

        <form className="card auth-form" onSubmit={submit} noValidate>
          <label className="field">
            <span>{t("auth.username")}</span>
            <input name="username" autoComplete="username" autoCapitalize="none" spellCheck={false} value={form.username} onChange={set("username")} maxLength={20} />
            {mode === "register" && <small className="muted">{t("auth.usernameHint")}</small>}
          </label>
          {mode === "register" && (
            <label className="field">
              <span>{t("auth.displayName")}</span>
              <input name="displayName" autoComplete="nickname" value={form.displayName} onChange={set("displayName")} maxLength={30} />
              <small className="muted">{t("auth.displayNameHint")}</small>
            </label>
          )}
          <label className="field">
            <span className="field-label-row">
              {t("auth.password")}
              <button type="button" className="link-btn" onClick={() => setShowPw((v) => !v)}>
                {showPw ? t("auth.hide") : t("auth.show")}
              </button>
            </span>
            <input name="password" type={pwType} autoComplete={mode === "login" ? "current-password" : "new-password"} value={form.password} onChange={set("password")} minLength={mode === "register" ? MIN_PASSWORD : undefined} />
            {mode === "register" && <small className="muted">{t("auth.passwordHint")}</small>}
          </label>
          {mode === "register" && (
            <label className="field">
              <span>{t("auth.confirm")}</span>
              <input name="confirm" type={pwType} autoComplete="new-password" value={form.confirm} onChange={set("confirm")} />
            </label>
          )}
          {error && (
            <div className="alert" role="alert">
              {t(`err.${error}`)}
            </div>
          )}
          <button type="submit" className="btn btn-block btn-lg" disabled={busy}>
            {mode === "login" ? t("auth.submitLogin") : t("auth.submitRegister")}
          </button>
          <p className="center small">
            {mode === "login" ? t("auth.noAccount") : t("auth.haveAccount")}{" "}
            <button type="button" className="link-btn" onClick={() => switchMode(mode === "login" ? "register" : "login")}>
              {mode === "login" ? t("auth.register") : t("auth.login")}
            </button>
          </p>
        </form>

        {mode === "login" && (
          <section className="card demo-box">
            <div>
              <b>🧪 {t("auth.demoTitle")}</b>
              <div className="small">
                {t("auth.username")}: <code>{DEMO_CREDENTIALS.username}</code> · {t("auth.password")}: <code>{DEMO_CREDENTIALS.password}</code>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => {
                setForm((f) => ({ ...f, username: DEMO_CREDENTIALS.username, password: DEMO_CREDENTIALS.password }));
                setError(null);
              }}
            >
              {t("auth.demoFill")}
            </button>
          </section>
        )}
        <p className="muted small center">🔒 {t("auth.localNote")}</p>
      </main>
    </>
  );
}
