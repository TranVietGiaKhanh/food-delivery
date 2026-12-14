import { useMemo } from "react";
import { Header } from "../components/Header";
import { KitchenCamera } from "../components/KitchenCamera";
import { Stars } from "../components/Stars";
import { findStall, SAMPLE_REVIEWS } from "../data/sampleData";
import { cartLines, linesCount, linesTotal, qtyOf } from "../domain/cart";
import { averageScores, reviewsForStall, SCORE_KEYS } from "../domain/ratings";
import { useConfirm } from "../components/ConfirmDialog";
import { useI18n } from "../i18n/LanguageContext";
import { navigate, paths, type StallTab } from "../router";
import { useStore } from "../store/AppContext";
import type { Stall } from "../types";

export function StallScreen({ stallId, tab }: { stallId: string; tab: StallTab }) {
  const { t, tx } = useI18n();
  const stall = findStall(stallId);
  if (!stall) {
    return (
      <>
        <Header title={t("stall.notFound")} back={paths.stalls()} />
        <main className="screen empty">{t("stall.notFound")}</main>
      </>
    );
  }
  const tabs: StallTab[] = ["menu", "reviews", "ingredients"];
  return (
    <>
      <Header title={tx(stall.name)} back={paths.stalls()} />
      <main className="screen stall-screen">
        <KitchenCamera stall={stall} />
        <div className="stall-meta">
          <div>
            📍 <b>{t("stall.pickupPlace")}:</b> {tx(stall.pickupPlace)}
          </div>
          <div className="muted small">
            🕒 {stall.openHours} · {t("stalls.prep", { n: stall.prepMinutes })}
          </div>
        </div>
        <div className="seg" role="tablist">
          {tabs.map((k) => (
            <a key={k} role="tab" aria-selected={tab === k} className={tab === k ? "active" : ""} href={paths.stall(stall.id, k)} onClick={(e) => { e.preventDefault(); navigate(paths.stall(stall.id, k), true); }}>
              {t(`stall.tab.${k}`)}
            </a>
          ))}
        </div>
        {tab === "menu" && <MenuTab stall={stall} />}
        {tab === "reviews" && <ReviewsTab stall={stall} />}
        {tab === "ingredients" && <IngredientsTab stall={stall} />}
      </main>
      {tab === "menu" && <CartBar stall={stall} />}
    </>
  );
}

function MenuTab({ stall }: { stall: Stall }) {
  const { t, tx, price } = useI18n();
  const { state, dispatch } = useStore();
  const confirm = useConfirm();
  const cart = state.cart;

  const add = async (itemId: string) => {
    if (cart.stallId && cart.stallId !== stall.id && cart.lines.length) {
      const other = findStall(cart.stallId);
      if (!(await confirm(t("stall.switchCart", { stall: other ? tx(other.name) : "" }), { confirmLabel: t("stall.switchCartOk") }))) return;
    }
    dispatch({ type: "cart/add", stallId: stall.id, itemId });
  };

  return (
    <ul className="menu-list">
      {stall.menu.map((item) => {
        const qty = cart.stallId === stall.id ? qtyOf(cart, item.id) : 0;
        return (
          <li key={item.id} className="menu-item">
            <div className="menu-emoji" aria-hidden>
              {item.emoji}
            </div>
            <div className="menu-info">
              <div className="menu-name">{tx(item.name)}</div>
              {item.description && <div className="muted small">{tx(item.description)}</div>}
              <div className="price">{price(item.price)}</div>
            </div>
            {qty === 0 ? (
              <button type="button" className="btn btn-sm" onClick={() => void add(item.id)}>
                + {t("stall.add")}
              </button>
            ) : (
              <Stepper value={qty} onChange={(q) => dispatch({ type: "cart/setQty", itemId: item.id, qty: q })} label={tx(item.name)} />
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function Stepper({ value, onChange, label }: { value: number; onChange: (v: number) => void; label: string }) {
  return (
    <div className="stepper">
      <button type="button" aria-label={`${label} −`} onClick={() => onChange(value - 1)}>
        −
      </button>
      <span aria-live="polite">{value}</span>
      <button type="button" aria-label={`${label} +`} onClick={() => onChange(value + 1)} disabled={value >= 20}>
        +
      </button>
    </div>
  );
}

function CartBar({ stall }: { stall: Stall }) {
  const { t, price } = useI18n();
  const { state } = useStore();
  if (state.cart.stallId !== stall.id) return null;
  const lines = cartLines(state.cart, stall);
  if (!lines.length) return null;
  return (
    <div className="cart-bar">
      <div>
        <div className="small">🛒 {t("cart.items", { n: linesCount(lines) })}</div>
        <div className="cart-total">{price(linesTotal(lines))}</div>
      </div>
      <a className="btn" href={paths.checkout()}>
        {t("cart.checkout")} →
      </a>
    </div>
  );
}

function ReviewsTab({ stall }: { stall: Stall }) {
  const { t, date } = useI18n();
  const { state } = useStore();
  const reviews = useMemo(() => reviewsForStall([...state.reviews, ...SAMPLE_REVIEWS], stall.id), [state.reviews, stall.id]);
  const avg = averageScores(reviews);
  return (
    <>
      <section className="card">
        <div className="avg-head">
          <h2>{t("stall.avgTitle")}</h2>
          <span className="muted small">
            {avg.count} {t("common.reviews")}
          </span>
        </div>
        <div className="avg-overall">
          <span className="big">{avg.overall.toFixed(1)}</span>
          <Stars value={avg.overall} size="md" />
        </div>
        {SCORE_KEYS.map((k) => (
          <div key={k} className="bar-row">
            <span className="bar-label">{t(`score.${k}`)}</span>
            <span className="bar">
              <span className="bar-fill" style={{ width: `${(avg[k] / 5) * 100}%` }} />
            </span>
            <span className="bar-value">{avg[k].toFixed(1)}</span>
          </div>
        ))}
      </section>
      {reviews.length === 0 ? (
        <p className="empty">{t("common.noReviews")}</p>
      ) : (
        <ul className="review-list">
          {reviews.map((r) => (
            <li key={r.id} className="card review">
              <div className="review-head">
                <span className="avatar" aria-hidden>
                  {r.reviewer.slice(0, 1).toUpperCase()}
                </span>
                <b>{r.reviewer}</b>
                <span className="muted small">{date(r.createdAt)}</span>
              </div>
              <div className="review-scores">
                {SCORE_KEYS.map((k) => (
                  <span key={k} className="chip">
                    {t(`score.${k}`)} <b>{r.scores[k]}</b>★
                  </span>
                ))}
              </div>
              {r.comment && <p className="review-comment">{r.comment}</p>}
              {r.photo && <img className="review-photo" src={r.photo} alt="" loading="lazy" />}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}

function IngredientsTab({ stall }: { stall: Stall }) {
  const { t, tx, date } = useI18n();
  const { now } = useStore();
  return (
    <section>
      <h2 className="section-title">🥬 {t("stall.ingredientsToday", { date: date(now) })}</h2>
      <ul className="ingredient-list">
        {[...stall.ingredients]
          .sort((a, b) => a.receivedAt.localeCompare(b.receivedAt))
          .map((ing) => (
            <li key={ing.id} className="card ingredient">
              <div className="ingredient-name">{tx(ing.name)}</div>
              <dl>
                <dt>{t("stall.origin")}</dt>
                <dd>{tx(ing.origin)}</dd>
                <dt>{t("stall.supplier")}</dt>
                <dd>{tx(ing.supplier)}</dd>
                <dt>{t("stall.receivedAt")}</dt>
                <dd>{ing.receivedAt}</dd>
                <dt>{t("stall.checker")}</dt>
                <dd>✅ {ing.checker}</dd>
              </dl>
            </li>
          ))}
      </ul>
    </section>
  );
}
