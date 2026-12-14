import { Header } from "../components/Header";
import { findStall } from "../data/sampleData";
import { linesCount } from "../domain/cart";
import { canReview, orderStatus, sortOrders, STATUS_FLOW } from "../domain/orders";
import { useI18n } from "../i18n/LanguageContext";
import { navigate, paths } from "../router";
import { useAccount, useStore } from "../store/AppContext";
import { ReviewSheet } from "./ReviewSheet";

export function OrdersScreen({ reviewOrderId }: { reviewOrderId?: string }) {
  const { t, tx, time, date, price } = useI18n();
  const { dispatch, now } = useStore();
  const { data } = useAccount();
  const orders = sortOrders(data.orders, now);

  return (
    <>
      <Header title={t("orders.title")} />
      <main className="screen">
        <p className="note">⏱️ {t("orders.demoNote")}</p>
        {orders.length === 0 ? (
          <div className="empty">
            <p>🧾 {t("orders.empty")}</p>
            <a className="btn" href={paths.stalls()}>
              {t("checkout.goStalls")}
            </a>
          </div>
        ) : (
          <ul className="order-list">
            {orders.map((o) => {
              const stall = findStall(o.stallId);
              const status = orderStatus(o, now);
              const step = STATUS_FLOW.indexOf(status);
              return (
                <li key={o.id} className={`card order ${status === "ready" ? "order-ready" : ""}`}>
                  <div className="order-head">
                    <span className="order-code">{o.code}</span>
                    <span className="order-stall">
                      {stall?.emoji} {stall ? tx(stall.name) : o.stallId}
                    </span>
                    <span className={`status status-${status}`}>{t(`orders.status.${status}`)}</span>
                  </div>
                  <ol className="progress" aria-label={t(`orders.status.${status}`)}>
                    {STATUS_FLOW.map((s, i) => (
                      <li key={s} className={i < step ? "done" : i === step ? "current" : ""}>
                        <span className="progress-dot" />
                        <span className="progress-label">{t(`orders.status.${s}`)}</span>
                      </li>
                    ))}
                  </ol>
                  <div className="order-lines small">
                    {o.lines.map((l) => (
                      <span key={l.itemId}>
                        {l.emoji} {tx(l.name)} ×{l.qty}
                      </span>
                    ))}
                  </div>
                  <div className="order-meta small muted">
                    <span>
                      🕒 {date(o.pickupSlot)} {time(o.pickupSlot)}
                    </span>
                    <span>📍 {stall ? tx(stall.pickupPlace) : ""}</span>
                    <span>{o.payment === "ticket" ? `🎫 ${t("orders.paidTicket", { n: linesCount(o.lines) })}` : `💵 ${t("orders.payOnPickup")} · ${price(o.total)}`}</span>
                  </div>
                  {status === "ready" && (
                    <button type="button" className="btn btn-block" onClick={() => dispatch({ type: "order/pickedUp", orderId: o.id, at: new Date().toISOString() })}>
                      ✋ {t("orders.pickedUpBtn")}
                    </button>
                  )}
                  {canReview(o, now) && (
                    <a className="btn btn-outline btn-block" href={paths.review(o.id)}>
                      ✍️ {t("orders.review")}
                    </a>
                  )}
                  {o.reviewId && <div className="reviewed small">✓ {t("orders.reviewed")}</div>}
                </li>
              );
            })}
          </ul>
        )}
      </main>
      {reviewOrderId && <ReviewSheet orderId={reviewOrderId} onClose={() => navigate(paths.orders(), true)} />}
    </>
  );
}
