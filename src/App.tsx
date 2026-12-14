import { useEffect, useRef } from "react";
import { TabBar } from "./components/TabBar";
import { ConfirmProvider } from "./components/ConfirmDialog";
import { ToastProvider, useToast } from "./components/Toast";
import { findStall } from "./data/sampleData";
import { orderStatus } from "./domain/orders";
import { LanguageProvider, useI18n } from "./i18n/LanguageContext";
import { useRoute } from "./router";
import { AppProvider, useStore } from "./store/AppContext";
import { CheckoutScreen } from "./screens/CheckoutScreen";
import { OrderCompleteScreen } from "./screens/OrderCompleteScreen";
import { OrdersScreen } from "./screens/OrdersScreen";
import { ReviewFormScreen } from "./screens/ReviewFormScreen";
import { StallListScreen } from "./screens/StallListScreen";
import { StallScreen } from "./screens/StallScreen";
import { TicketsScreen } from "./screens/TicketsScreen";

/** Thông báo khi đơn chuyển sang "Sẵn sàng" (toast + thông báo trình duyệt + rung). */
function ReadyNotifier() {
  const { state, dispatch, now } = useStore();
  const { t, tx } = useI18n();
  const toast = useToast();
  const sent = useRef(new Set<string>());
  useEffect(() => {
    const ready = state.orders.filter((o) => !o.readyNotified && !sent.current.has(o.id) && orderStatus(o, now) === "ready");
    if (!ready.length) return;
    ready.forEach((o) => sent.current.add(o.id));
    for (const o of ready) {
      const stall = findStall(o.stallId);
      const msg = t("orders.readyToast", { code: o.code, stall: stall ? tx(stall.name) : "", place: stall ? tx(stall.pickupPlace) : "" });
      toast(msg, "success");
      try {
        if ("Notification" in window && Notification.permission === "granted") new Notification(t("appName"), { body: msg, tag: o.id });
      } catch {
        /* một số trình duyệt di động không cho tạo Notification trực tiếp */
      }
    }
    try {
      navigator.vibrate?.(200);
    } catch {
      /* bỏ qua */
    }
    dispatch({ type: "order/notified", orderIds: ready.map((o) => o.id) });
  }, [state.orders, now, dispatch, t, tx, toast]);
  return null;
}

function StorageWarning() {
  const { storageError } = useStore();
  const { t } = useI18n();
  return storageError ? <div className="storage-error" role="alert">⚠ {t("err.storage")}</div> : null;
}

function Screens() {
  const route = useRoute();
  let screen;
  switch (route.name) {
    case "stalls":
      screen = <StallListScreen />;
      break;
    case "stall":
      screen = <StallScreen stallId={route.stallId} tab={route.tab} />;
      break;
    case "checkout":
      screen = <CheckoutScreen />;
      break;
    case "orderComplete":
      screen = <OrderCompleteScreen orderId={route.orderId} />;
      break;
    case "orders":
      screen = <OrdersScreen />;
      break;
    case "review":
      screen = <ReviewFormScreen orderId={route.orderId} />;
      break;
    case "tickets":
      screen = <TicketsScreen />;
      break;
  }
  const withCartBar = route.name === "stall" && route.tab === "menu";
  return (
    <div className={`app ${withCartBar ? "has-cart-bar" : ""}`}>
      <StorageWarning />
      {screen}
      <TabBar route={route} />
      <ReadyNotifier />
    </div>
  );
}

export default function App() {
  return (
    <LanguageProvider>
      <AppProvider>
        <ToastProvider>
          <ConfirmProvider>
            <Screens />
          </ConfirmProvider>
        </ToastProvider>
      </AppProvider>
    </LanguageProvider>
  );
}
