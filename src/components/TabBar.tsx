import { useI18n } from "../i18n/LanguageContext";
import { paths, type Route } from "../router";
import { useAccount, useStore } from "../store/AppContext";
import { readyCount } from "../domain/orders";

export function TabBar({ route }: { route: Route }) {
  const { t } = useI18n();
  const { now } = useStore();
  const { data } = useAccount();
  const badge = readyCount(data.orders, now);
  const current =
    route.name === "orders" || route.name === "review" ? "orders" : route.name === "tickets" ? "tickets" : "stalls";
  const tabs = [
    { key: "stalls", href: paths.stalls(), icon: "🏪", label: t("tab.stalls") },
    { key: "orders", href: paths.orders(), icon: "🧾", label: t("tab.orders"), badge },
    { key: "tickets", href: paths.tickets(), icon: "🎫", label: t("tab.tickets") },
  ];
  return (
    <nav className="tabbar">
      {tabs.map((tab) => (
        <a key={tab.key} href={tab.href} className={`tab ${current === tab.key ? "active" : ""}`} aria-current={current === tab.key ? "page" : undefined}>
          <span className="tab-icon" aria-hidden>
            {tab.icon}
            {tab.badge ? <span className="badge">{tab.badge}</span> : null}
          </span>
          <span className="tab-label">{tab.label}</span>
        </a>
      ))}
    </nav>
  );
}
