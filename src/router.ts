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

/**
 * Đường dẫn dạng "#ten-man-hinh" (chỉ chữ, số, gạch ngang) để chạy được cả khi app
 * được nhúng trong trình xem chỉ chấp nhận hash đơn giản:
 *   #stalls, #stall-<id>-<tab>, #checkout, #done-<orderId>, #orders, #review-<orderId>, #tickets
 * Mã quầy không chứa "-"; mã đơn có thể chứa "-".
 */
export function parseRoute(hash: string): Route {
  const h = hash.replace(/^#\/?/, "");
  if (h === "checkout") return { name: "checkout" };
  if (h === "orders") return { name: "orders" };
  if (h === "tickets") return { name: "tickets" };
  if (h.startsWith("done-") && h.length > 5) return { name: "orderComplete", orderId: h.slice(5) };
  if (h.startsWith("review-") && h.length > 7) return { name: "review", orderId: h.slice(7) };
  const m = /^stall-([a-z0-9]+)(?:-([a-z]+))?$/.exec(h);
  if (m) return { name: "stall", stallId: m[1], tab: TABS.includes(m[2] as StallTab) ? (m[2] as StallTab) : "menu" };
  return { name: "stalls" };
}

export const paths = {
  stalls: () => "#stalls",
  stall: (id: string, tab: StallTab = "menu") => `#stall-${id}-${tab}`,
  checkout: () => "#checkout",
  orderComplete: (id: string) => `#done-${id}`,
  orders: () => "#orders",
  review: (orderId: string) => `#review-${orderId}`,
  tickets: () => "#tickets",
};

export function navigate(path: string, replace = false) {
  if (replace) {
    try {
      history.replaceState(null, "", path);
    } catch {
      location.hash = path;
      return;
    }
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
