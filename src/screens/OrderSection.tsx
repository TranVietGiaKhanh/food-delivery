import { useMemo, useState } from "react";
import { useToast } from "../components/Toast";
import { cartLines, linesCount, linesTotal } from "../domain/cart";
import { buildOrder, CheckoutError } from "../domain/checkout";
import { generatePickupSlots, slotRemaining } from "../domain/pickup";
import { availableMeals, TicketError } from "../domain/tickets";
import { useI18n } from "../i18n/LanguageContext";
import { navigate, paths } from "../router";
import { useAccount, useStore } from "../store/AppContext";
import type { PaymentMethod, Stall } from "../types";
import { newId } from "../utils/id";
import { Stepper } from "./Stepper";

/** Xin quyền thông báo trình duyệt (bỏ qua nếu bị chặn, ví dụ khi app chạy trong khung nhúng). */
function askNotificationPermission() {
  try {
    if ("Notification" in window && Notification.permission === "default") void Notification.requestPermission().catch(() => {});
  } catch {
    /* bỏ qua */
  }
}

/** Phần đặt món ở cuối tab Thực đơn: món đã chọn, giờ nhận (còn bao nhiêu suất), cách trả, nút "Đặt món". */
export function OrderSection({ stall }: { stall: Stall }) {
  const { t, tx, price, time } = useI18n();
  const { dispatch, now } = useStore();
  const { data, allOrders } = useAccount();
  const toast = useToast();
  const lines = data.cart.stallId === stall.id ? cartLines(data.cart, stall) : [];
  const need = linesCount(lines);
  const have = availableMeals(data.tickets, now);
  const minute = Math.floor(now.getTime() / 60_000);
  const slots = useMemo(() => generatePickupSlots(new Date(minute * 60_000), stall.prepMinutes), [minute, stall]);

  const [slot, setSlot] = useState<string | null>(null);
  const [payment, setPayment] = useState<PaymentMethod>(() => (have > 0 ? "ticket" : "onPickup"));
  const [error, setError] = useState<string | null>(null);

  if (!lines.length) return null;

  const remaining = (d: Date) => slotRemaining(stall.id, d, allOrders);
  const selectedSlot = slot && slots.some((s) => s.toISOString() === slot && remaining(s) >= need) ? slot : null;
  const ticketShort = payment === "ticket" && have < need;

  const place = () => {
    setError(null);
    try {
      const { order, tickets } = buildOrder({ cart: data.cart, stall, pickupSlot: selectedSlot, payment, orders: allOrders, tickets: data.tickets, now: new Date(), id: newId("o") });
      dispatch({ type: "order/placed", order, tickets });
      askNotificationPermission();
      toast(t("orders.placedToast", { code: order.code, place: tx(stall.pickupPlace) }), "success");
      navigate(paths.orders());
    } catch (e) {
      if (e instanceof TicketError) setError(t(`err.${e.code}`, { have: e.available, need }));
      else if (e instanceof CheckoutError) setError(t(`err.${e.code}`));
      else setError(String(e));
    }
  };

  return (
    <section id="order-section" className="order-section">
      <h2 className="section-title">🛒 {t("order.title")}</h2>
      <div className="card">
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
      </div>

      <div className="card">
        <h3 className="sub-title">🕒 {t("checkout.slot")}</h3>
        <p className="muted small">{t("checkout.slotHint")}</p>
        <div className="slots">
          {slots.map((s) => {
            const iso = s.toISOString();
            const left = remaining(s);
            const disabled = left < need;
            return (
              <button
                key={iso}
                type="button"
                disabled={disabled}
                className={`slot ${selectedSlot === iso ? "active" : ""}`}
                aria-pressed={selectedSlot === iso}
                onClick={() => {
                  setSlot(iso);
                  setError(null);
                }}
              >
                <span className="slot-time">{time(s)}</span>
                <span className="slot-left">{left === 0 ? t("checkout.slotFull") : t("checkout.slotLeft", { n: left })}</span>
              </button>
            );
          })}
        </div>
        <p className="small">
          📍 {t("stall.pickupPlace")}: <b>{tx(stall.pickupPlace)}</b>
        </p>
      </div>

      <div className="card">
        <h3 className="sub-title">💳 {t("checkout.payment")}</h3>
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
            {have === 0 ? t("err.NO_TICKET") : t("err.NOT_ENOUGH", { have, need })} <a href={paths.tickets()}>{t("checkout.buyTickets")} →</a>
          </div>
        )}
      </div>

      {error && !ticketShort && (
        <div className="alert" role="alert">
          {error}
        </div>
      )}
      <button type="button" className="btn btn-block btn-lg" onClick={place}>
        {t("checkout.place")} · {payment === "ticket" ? t("common.meals", { n: need }) : price(linesTotal(lines))}
      </button>
    </section>
  );
}
