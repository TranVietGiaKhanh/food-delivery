import { useMemo, useState } from "react";
import { Header } from "../components/Header";
import { findStall } from "../data/sampleData";
import { cartLines, linesCount, linesTotal } from "../domain/cart";
import { buildOrder, CheckoutError } from "../domain/checkout";
import { generatePickupSlots } from "../domain/pickup";
import { availableMeals, TicketError } from "../domain/tickets";
import { useI18n } from "../i18n/LanguageContext";
import { navigate, paths } from "../router";
import { useStore } from "../store/AppContext";
import type { PaymentMethod } from "../types";
import { newId } from "../utils/id";
import { Stepper } from "./StallScreen";

/** Xin quyền thông báo trình duyệt (bỏ qua nếu bị chặn, ví dụ khi app chạy trong khung nhúng). */
function askNotificationPermission() {
  try {
    if ("Notification" in window && Notification.permission === "default") void Notification.requestPermission().catch(() => {});
  } catch {
    /* bỏ qua */
  }
}

export function CheckoutScreen() {
  const { t, tx, price, time } = useI18n();
  const { state, dispatch, now } = useStore();
  const stall = findStall(state.cart.stallId);
  const lines = stall ? cartLines(state.cart, stall) : [];
  const need = linesCount(lines);
  const have = availableMeals(state.tickets, now);
  const minute = Math.floor(now.getTime() / 60_000);
  const slots = useMemo(() => (stall ? generatePickupSlots(new Date(minute * 60_000), stall.prepMinutes) : []), [minute, stall]);

  const [slot, setSlot] = useState<string | null>(null);
  const [payment, setPayment] = useState<PaymentMethod>(() => (have > 0 ? "ticket" : "onPickup"));
  const [error, setError] = useState<string | null>(null);

  const selectedSlot = slot && slots.some((s) => s.toISOString() === slot) ? slot : null;

  if (!stall || lines.length === 0) {
    return (
      <>
        <Header title={t("checkout.title")} back={paths.stalls()} />
        <main className="screen empty">
          <p>🛒 {t("checkout.empty")}</p>
          <a className="btn" href={paths.stalls()}>
            {t("checkout.goStalls")}
          </a>
        </main>
      </>
    );
  }

  const ticketShort = payment === "ticket" && have < need;

  const place = () => {
    setError(null);
    try {
      const { order, tickets } = buildOrder({ cart: state.cart, stall, pickupSlot: selectedSlot, payment, orders: state.orders, tickets: state.tickets, now: new Date(), id: newId("o") });
      dispatch({ type: "order/placed", order, tickets });
      askNotificationPermission();
      navigate(paths.orderComplete(order.id), true);
    } catch (e) {
      let msg = String(e);
      if (e instanceof TicketError) msg = t(`err.${e.code}`, { have: e.available, need });
      else if (e instanceof CheckoutError) msg = t(`err.${e.code}`);
      setError(msg);
    }
  };

  return (
    <>
      <Header title={t("checkout.title")} back={paths.stall(stall.id)} />
      <main className="screen checkout">
        <section className="card">
          <h2 className="section-title">
            {stall.emoji} {tx(stall.name)} · {t("checkout.items")}
          </h2>
          <ul className="line-list">
            {lines.map((l) => (
              <li key={l.itemId}>
                <span className="line-emoji">{l.emoji}</span>
                <span className="line-name">
                  {tx(l.name)}
                  <span className="muted small"> {price(l.price)}</span>
                </span>
                <Stepper value={l.qty} label={tx(l.name)} onChange={(q) => dispatch({ type: "cart/setQty", itemId: l.itemId, qty: q })} />
              </li>
            ))}
          </ul>
          <div className="total-row">
            <span>{t("checkout.total")}</span>
            <b>{price(linesTotal(lines))}</b>
          </div>
        </section>

        <section className="card">
          <h2 className="section-title">🕒 {t("checkout.slot")}</h2>
          <p className="muted small">{t("checkout.slotHint")}</p>
          <div className="slots">
            {slots.map((s) => {
              const iso = s.toISOString();
              return (
                <button key={iso} type="button" className={`slot ${selectedSlot === iso ? "active" : ""}`} aria-pressed={selectedSlot === iso} onClick={() => setSlot(iso)}>
                  {time(s)}
                </button>
              );
            })}
          </div>
          <p className="small">
            📍 {t("stall.pickupPlace")}: <b>{tx(stall.pickupPlace)}</b>
          </p>
        </section>

        <section className="card">
          <h2 className="section-title">💳 {t("checkout.payment")}</h2>
          <label className={`radio ${payment === "ticket" ? "active" : ""}`}>
            <input type="radio" name="pay" checked={payment === "ticket"} onChange={() => setPayment("ticket")} />
            <span>
              🎫 {t("checkout.pay.ticket")}
              <span className={`small block ${have < need ? "danger" : "muted"}`}>{t("checkout.ticketNeed", { need, have })}</span>
              <span className="muted small block">{t("checkout.ticketHint")}</span>
            </span>
          </label>
          <label className={`radio ${payment === "onPickup" ? "active" : ""}`}>
            <input type="radio" name="pay" checked={payment === "onPickup"} onChange={() => setPayment("onPickup")} />
            <span>💵 {t("checkout.pay.onPickup")}</span>
          </label>
          {ticketShort && (
            <div className="alert">
              {have === 0 ? t("err.NO_TICKET") : t("err.NOT_ENOUGH", { have, need })}{" "}
              <a href={paths.tickets()}>{t("checkout.buyTickets")} →</a>
            </div>
          )}
        </section>

        {error && !ticketShort && <div className="alert" role="alert">{error}</div>}
        <button type="button" className="btn btn-block btn-lg" onClick={place}>
          {t("checkout.place")} · {payment === "ticket" ? t("common.meals", { n: need }) : price(linesTotal(lines))}
        </button>
      </main>
    </>
  );
}
