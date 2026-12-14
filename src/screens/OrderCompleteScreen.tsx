import { Header } from "../components/Header";
import { findStall } from "../data/sampleData";
import { orderStatus } from "../domain/orders";
import { useI18n } from "../i18n/LanguageContext";
import { paths } from "../router";
import { useStore } from "../store/AppContext";

export function OrderCompleteScreen({ orderId }: { orderId: string }) {
  const { t, tx, time, price } = useI18n();
  const { state, now } = useStore();
  const order = state.orders.find((o) => o.id === orderId);
  const stall = order && findStall(order.stallId);
  if (!order || !stall) {
    return (
      <>
        <Header title={t("done.title")} back={paths.orders()} />
        <main className="screen empty">
          <a className="btn" href={paths.orders()}>
            {t("done.toOrders")}
          </a>
        </main>
      </>
    );
  }
  const status = orderStatus(order, now);
  return (
    <>
      <Header title={t("done.title")} />
      <main className="screen done">
        <div className="done-check" aria-hidden>
          ✅
        </div>
        <h2>{t("done.thanks")}</h2>
        <section className="card code-card" style={{ ["--stall" as string]: stall.color }}>
          <div className="muted small">{t("done.code")}</div>
          <div className="code">{order.code}</div>
          <div className="muted small">{t("done.codeHint")}</div>
        </section>
        <section className="card">
          <dl className="kv">
            <dt>📍 {t("done.place")}</dt>
            <dd>
              <b>{tx(stall.pickupPlace)}</b>
              <div className="muted small">{tx(stall.name)}</div>
            </dd>
            <dt>🕒 {t("done.time")}</dt>
            <dd>
              <b>{time(order.pickupSlot)}</b>
            </dd>
            <dt>💳 {t("checkout.payment")}</dt>
            <dd>{order.payment === "ticket" ? t("orders.paidTicket", { n: order.ticketUsage.reduce((s, u) => s + u.meals, 0) }) : `${t("orders.payOnPickup")} · ${price(order.total)}`}</dd>
            <dt>📦</dt>
            <dd>
              <span className={`status status-${status}`}>{t(`orders.status.${status}`)}</span>
            </dd>
          </dl>
        </section>
        <a className="btn btn-block" href={paths.orders()}>
          {t("done.toOrders")}
        </a>
        <a className="btn btn-ghost btn-block" href={paths.stalls()}>
          {t("done.toStalls")}
        </a>
      </main>
    </>
  );
}
