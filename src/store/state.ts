import type { Cart, Order, Review, Ticket, TicketPlan, User } from "../types";
import { DEFAULT_TICKET_PLANS, DEMO_USER } from "../data/sampleData";
import { addToCart, EMPTY_CART, setQty } from "../domain/cart";

/** Dữ liệu riêng của từng tài khoản. */
export interface UserData {
  cart: Cart;
  orders: Order[];
  tickets: Ticket[];
}

export interface AppState {
  users: User[];
  /** Tài khoản đang đăng nhập (null: chưa đăng nhập). */
  session: string | null;
  data: Record<string, UserData>;
  /** Đánh giá do người dùng viết (dùng chung cho mọi tài khoản; đánh giá mẫu nằm trong sampleData). */
  reviews: Review[];
  /** Các gói vé (dùng chung). */
  plans: TicketPlan[];
}

export const EMPTY_USER_DATA: UserData = { cart: EMPTY_CART, orders: [], tickets: [] };

export const initialState: AppState = {
  users: [DEMO_USER],
  session: null,
  data: {},
  reviews: [],
  plans: DEFAULT_TICKET_PLANS,
};

export const currentUser = (s: AppState): User | null => s.users.find((u) => u.id === s.session) ?? null;
export const userData = (s: AppState): UserData => (s.session && s.data[s.session]) || EMPTY_USER_DATA;
/** Mọi đơn trên máy này, của mọi tài khoản. */
export const allOrders = (s: AppState): Order[] => Object.values(s.data).flatMap((d) => d.orders);

export type Action =
  | { type: "auth/registered"; user: User }
  | { type: "auth/login"; userId: string }
  | { type: "auth/logout" }
  | { type: "cart/add"; stallId: string; itemId: string }
  | { type: "cart/setQty"; itemId: string; qty: number }
  | { type: "cart/clear" }
  | { type: "order/placed"; order: Order; tickets: Ticket[] }
  | { type: "order/pickedUp"; orderId: string; at: string }
  | { type: "order/notified"; orderIds: string[] }
  | { type: "review/add"; review: Review }
  | { type: "ticket/purchased"; ticket: Ticket }
  | { type: "plan/update"; plan: TicketPlan }
  | { type: "plan/add"; plan: TicketPlan }
  | { type: "plan/reset" }
  | { type: "demo/reset" };

/** Áp dụng thay đổi lên dữ liệu của tài khoản đang đăng nhập; chưa đăng nhập thì bỏ qua. */
function withUser(s: AppState, fn: (d: UserData) => UserData): AppState {
  if (!s.session || !s.users.some((u) => u.id === s.session)) return s;
  const cur = s.data[s.session] ?? EMPTY_USER_DATA;
  const next = fn(cur);
  return next === cur ? s : { ...s, data: { ...s.data, [s.session]: next } };
}

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "auth/registered":
      if (state.users.some((u) => u.username === action.user.username || u.id === action.user.id)) return state;
      return { ...state, users: [...state.users, action.user], session: action.user.id, data: { ...state.data, [action.user.id]: EMPTY_USER_DATA } };
    case "auth/login":
      return state.users.some((u) => u.id === action.userId) ? { ...state, session: action.userId } : state;
    case "auth/logout":
      return { ...state, session: null };
    case "cart/add":
      return withUser(state, (d) => ({ ...d, cart: addToCart(d.cart, action.stallId, action.itemId) }));
    case "cart/setQty":
      return withUser(state, (d) => ({ ...d, cart: setQty(d.cart, action.itemId, action.qty) }));
    case "cart/clear":
      return withUser(state, (d) => ({ ...d, cart: EMPTY_CART }));
    case "order/placed":
      return withUser(state, (d) => ({ ...d, orders: [action.order, ...d.orders], tickets: action.tickets, cart: EMPTY_CART }));
    case "order/pickedUp":
      return withUser(state, (d) => ({
        ...d,
        orders: d.orders.map((o) => (o.id === action.orderId && !o.pickedUpAt ? { ...o, pickedUpAt: action.at, readyNotified: true } : o)),
      }));
    case "order/notified": {
      const ids = new Set(action.orderIds);
      return withUser(state, (d) => ({ ...d, orders: d.orders.map((o) => (ids.has(o.id) ? { ...o, readyNotified: true } : o)) }));
    }
    case "review/add": {
      const { review } = action;
      if (!state.session) return state;
      // Chỉ đơn đã nhận đồ của chính tài khoản này, mỗi đơn một lần.
      if (review.orderId) {
        const order = userData(state).orders.find((o) => o.id === review.orderId);
        if (!order || order.reviewId || !order.pickedUpAt) return state;
      }
      const withReview = { ...state, reviews: [{ ...review, userId: state.session }, ...state.reviews] };
      return review.orderId ? withUser(withReview, (d) => ({ ...d, orders: d.orders.map((o) => (o.id === review.orderId ? { ...o, reviewId: review.id } : o)) })) : withReview;
    }
    case "ticket/purchased":
      return withUser(state, (d) => ({ ...d, tickets: [...d.tickets, action.ticket] }));
    case "plan/update":
      return { ...state, plans: state.plans.map((p) => (p.id === action.plan.id ? action.plan : p)) };
    case "plan/add":
      return state.plans.some((p) => p.id === action.plan.id) ? state : { ...state, plans: [...state.plans, action.plan] };
    case "plan/reset":
      return { ...state, plans: DEFAULT_TICKET_PLANS };
    case "demo/reset":
      // Giữ tài khoản và phiên đăng nhập, xóa đơn, vé, đánh giá, gói vé.
      return { ...initialState, users: state.users, session: state.session };
  }
}
