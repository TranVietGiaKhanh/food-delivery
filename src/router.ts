import { useEffect, useState } from "react";

export type StallTab = "menu" | "reviews" | "ingredients";

export type Route =
  | { name: "stalls" }
  | { name: "stall"; stallId: string; tab: StallTab }
  | { name: "checkout" }
  | { name: "orderComplete"; orderId: string }
  | { name: "orders" }
  | { name: "review"; orderId: string }
  | { name: "tickets" };

const TABS: StallTab[] = ["menu", "reviews", "ingredients"];

export function parseRoute(hash: string): Route {
  const parts = hash.replace(/^#\/?/, "").split("/").filter(Boolean).map(decodeURIComponent);
  switch (parts[0]) {
    case "stall":
      if (parts[1]) return { name: "stall", stallId: parts[1], tab: TABS.includes(parts[2] as StallTab) ? (parts[2] as StallTab) : "menu" };
      break;
    case "checkout":
      return { name: "checkout" };
    case "order-complete":
      if (parts[1]) return { name: "orderComplete", orderId: parts[1] };
      break;
    case "orders":
      return { name: "orders" };
    case "review":
      if (parts[1]) return { name: "review", orderId: parts[1] };
      break;
    case "tickets":
      return { name: "tickets" };
  }
  return { name: "stalls" };
}

export const paths = {
  stalls: () => "#/stalls",
  stall: (id: string, tab: StallTab = "menu") => `#/stall/${encodeURIComponent(id)}/${tab}`,
  checkout: () => "#/checkout",
  orderComplete: (id: string) => `#/order-complete/${encodeURIComponent(id)}`,
  orders: () => "#/orders",
  review: (orderId: string) => `#/review/${encodeURIComponent(orderId)}`,
  tickets: () => "#/tickets",
};

export function navigate(path: string, replace = false) {
  if (replace) {
    history.replaceState(null, "", path);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  } else {
    location.hash = path;
  }
}

export function useRoute(): Route {
  const [route, setRoute] = useState(() => parseRoute(location.hash));
  useEffect(() => {
    const on = () => {
      setRoute(parseRoute(location.hash));
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", on);
    return () => window.removeEventListener("hashchange", on);
  }, []);
  return route;
}
