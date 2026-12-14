import { useState } from "react";
import { useConfirm } from "../components/ConfirmDialog";
import { Header } from "../components/Header";
import { useToast } from "../components/Toast";
import { availableMeals, daysLeft, isActive, planPerMeal, planSavings, purchaseTicket, REFERENCE_MEAL_PRICE, validatePlan } from "../domain/tickets";
import { useI18n } from "../i18n/LanguageContext";
import { useAccount, useStore } from "../store/AppContext";
import type { TicketPlan } from "../types";
import { newId } from "../utils/id";

const NEW_PLAN = "__new__";

export function TicketsScreen() {
  const { t, tx, price, date } = useI18n();
  const { state, dispatch, now, storageAvailable } = useStore();
  const { data } = useAccount();
  const toast = useToast();
  const confirm = useConfirm();
  const [editing, setEditing] = useState<string | null>(null);

  const available = availableMeals(data.tickets, now);
  const active = data.tickets.filter((x) => isActive(x, now)).sort((a, b) => a.expiresAt.localeCompare(b.expiresAt));
  const tickets = [...data.tickets].sort((a, b) => Number(isActive(b, now)) - Number(isActive(a, now)) || b.purchasedAt.localeCompare(a.purchasedAt));

  const buy = async (plan: TicketPlan) => {
    if (!(await confirm(t("tickets.confirmBuy", { name: tx(plan.name) }), { confirmLabel: t("tickets.buy") }))) return;
    dispatch({ type: "ticket/purchased", ticket: purchaseTicket(plan, new Date(), newId("t")) });
    toast(t("tickets.bought", { name: tx(plan.name), n: plan.meals }), "success");
  };

  return (
    <>
      <Header title={t("tickets.title")} />
      <main className="screen">
        <section className="card summary">
          <div>
            <div className="muted small">{t("tickets.available")}</div>
            <div className="big">{t("common.meals", { n: available })}</div>
          </div>
          <div>
            <div className="muted small">{t("tickets.nextExpiry")}</div>
            <div className="mid">{active[0] ? date(active[0].expiresAt) : "–"}</div>
          </div>
        </section>

        <h2 className="section-title">🎫 {t("tickets.mine")}</h2>
        {tickets.length === 0 ? (
          <p className="empty small">{t("tickets.none")}</p>
        ) : (
          <ul className="ticket-list">
            {tickets.map((x) => {
              const expired = new Date(x.expiresAt) < now;
              const usedUp = x.remaining === 0;
              return (
                <li key={x.id} className={`card ticket ${expired || usedUp ? "inactive" : ""}`}>
                  <div className="ticket-head">
                    <b>{tx(x.name)}</b>
                    {expired ? (
                      <span className="tag tag-gray">{t("tickets.expired")}</span>
                    ) : usedUp ? (
                      <span className="tag tag-gray">{t("tickets.usedUp")}</span>
                    ) : (
                      <span className="tag">{t("tickets.daysLeft", { n: daysLeft(x, now) })}</span>
                    )}
                  </div>
                  <div className="bar">
                    <span className="bar-fill" style={{ width: `${(x.remaining / x.totalMeals) * 100}%` }} />
                  </div>
                  <div className="ticket-meta small">
                    <span>{t("tickets.remaining", { r: x.remaining, t: x.totalMeals })}</span>
                    <span className="muted">{t("tickets.expires", { date: date(x.expiresAt) })}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}

        <h2 className="section-title">🛍️ {t("tickets.plans")}</h2>
        <ul className="plan-list">
          {state.plans.map((p) =>
            editing === p.id ? (
              <PlanEditor
                key={p.id}
                plan={p}
                onCancel={() => setEditing(null)}
                onSave={(plan) => {
                  dispatch({ type: "plan/update", plan });
                  setEditing(null);
                  toast(t("tickets.planSaved"), "success");
                }}
              />
            ) : (
              <li key={p.id} className="card plan">
                <div className="plan-info">
                  <b>{tx(p.name)}</b>
                  <div className="plan-facts small">
                    <span>🍱 {t("common.meals", { n: p.meals })}</span>
                    <span>📅 {t("tickets.validity", { n: p.days })}</span>
                    <span>🏷️ {t("tickets.perMeal", { price: price(planPerMeal(p)) })}</span>
                  </div>
                  <div className="price">{price(p.price)}</div>
                  {planSavings(p) > 0 && <div className="savings small">💰 {t("tickets.savings", { price: price(planSavings(p)) })}</div>}
                </div>
                <div className="plan-actions">
                  <button type="button" className="btn btn-sm" onClick={() => void buy(p)}>
                    {t("tickets.buy")}
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setEditing(p.id)}>
                    ✏️ {t("common.edit")}
                  </button>
                </div>
              </li>
            ),
          )}
          {editing === NEW_PLAN ? (
            <PlanEditor
              plan={{ id: newId("plan"), name: { ja: "", vi: "" }, meals: 20, days: 14, price: 800000 }}
              title={t("tickets.newPlan")}
              onCancel={() => setEditing(null)}
              onSave={(plan) => {
                dispatch({ type: "plan/add", plan });
                setEditing(null);
                toast(t("tickets.planAdded"), "success");
              }}
            />
          ) : (
            <li>
              <button type="button" className="btn btn-outline btn-block" onClick={() => setEditing(NEW_PLAN)}>
                + {t("tickets.addPlan")}
              </button>
            </li>
          )}
        </ul>
        <p className="muted small">
          {t("tickets.demoPay")}
          <br />
          {t("tickets.reference", { price: price(REFERENCE_MEAL_PRICE) })}
        </p>
        {!storageAvailable && <p className="muted small">{t("tickets.memoryOnly")}</p>}
        <div className="footer-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => dispatch({ type: "plan/reset" })}>
            ↺ {t("tickets.resetPlans")}
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-sm danger"
            onClick={async () => {
              if (await confirm(t("tickets.confirmReset"), { confirmLabel: t("tickets.resetDemo"), danger: true })) dispatch({ type: "demo/reset" });
            }}
          >
            ⚠ {t("tickets.resetDemo")}
          </button>
        </div>
      </main>
    </>
  );
}

function PlanEditor({ plan, title, onSave, onCancel }: { plan: TicketPlan; title?: string; onSave: (p: TicketPlan) => void; onCancel: () => void }) {
  const { t } = useI18n();
  const [draft, setDraft] = useState({ ja: plan.name.ja, vi: plan.name.vi, meals: String(plan.meals), days: String(plan.days), price: String(plan.price) });
  const [error, setError] = useState(false);
  const set = (k: keyof typeof draft) => (e: React.ChangeEvent<HTMLInputElement>) => setDraft((d) => ({ ...d, [k]: e.target.value }));

  const save = () => {
    const next: TicketPlan = { ...plan, name: { ja: draft.ja.trim(), vi: draft.vi.trim() }, meals: Number(draft.meals), days: Number(draft.days), price: Number(draft.price) };
    if (!validatePlan(next)) return setError(true);
    onSave(next);
  };

  return (
    <li className="card plan-editor">
      <h3>{title ?? t("tickets.editPlan")}</h3>
      <label className="field">
        <span>{t("tickets.nameJa")}</span>
        <input value={draft.ja} onChange={set("ja")} maxLength={40} />
      </label>
      <label className="field">
        <span>{t("tickets.nameVi")}</span>
        <input value={draft.vi} onChange={set("vi")} maxLength={40} />
      </label>
      <div className="field-row">
        <label className="field">
          <span>{t("tickets.mealsField")}</span>
          <input type="number" inputMode="numeric" min={1} max={200} value={draft.meals} onChange={set("meals")} />
        </label>
        <label className="field">
          <span>{t("tickets.daysField")}</span>
          <input type="number" inputMode="numeric" min={1} max={366} value={draft.days} onChange={set("days")} />
        </label>
      </div>
      <label className="field">
        <span>{t("tickets.priceField")}</span>
        <input type="number" inputMode="numeric" min={0} step={1000} value={draft.price} onChange={set("price")} />
      </label>
      {error && <div className="alert">{t("err.INVALID_PLAN")}</div>}
      <div className="row-end">
        <button type="button" className="btn btn-ghost btn-sm" onClick={onCancel}>
          {t("common.cancel")}
        </button>
        <button type="button" className="btn btn-sm" onClick={save}>
          {t("common.save")}
        </button>
      </div>
    </li>
  );
}
