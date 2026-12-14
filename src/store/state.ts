import type { Cart, Order, Review, Ticket, TicketPlan } from "../types";
import { DEFAULT_TICKET_PLANS } from "../data/sampleData";
import { addToCart, EMPTY_CART, setQty } from "../domain/cart";

export interface AppState {
  cart: Cart;
  orders: Order[];
  /** Đánh giá do người dùng viết (đánh giá mẫu nằm trong sampleData). */
  reviews: Review[];
  tickets: Ticket[];
  plans: TicketPlan[];
  userName: string;
}

export const initialState: AppState = {
  cart: EMPTY_CART,
  orders: [],
  reviews: [],
  tickets: [],
  plans: DEFAULT_TICKET_PLANS,
  userName: "",
};

export type Action =
  | { type: "cart/add"; stallId: string; itemId: string }
  | { type: "cart/setQty"; itemId: string; qty: number }
  | { type: "cart/clear" }
  | { type: "order/placed"; order: Order; tickets: Ticket[] }
  | { type: "order/pickedUp"; orderId: string; at: string }
  | { type: "order/notified"; orderIds: string[] }
  | { type: "review/add"; review: Review }
  | { type: "ticket/purchased"; ticket: Ticket }
  | { type: "plan/update"; plan: TicketPlan }
  | { type: "plan/reset" }
  | { type: "demo/reset" };

export function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "cart/add":
      return { ...state, cart: addToCart(state.cart, action.stallId, action.itemId) };
    case "cart/setQty":
      return { ...state, cart: setQty(state.cart, action.itemId, action.qty) };
    case "cart/clear":
      return { ...state, cart: EMPTY_CART };
    case "order/placed":
      return { ...state, orders: [action.order, ...state.orders], tickets: action.tickets, cart: EMPTY_CART };
    case "order/pickedUp":
      return {
        ...state,
        orders: state.orders.map((o) => (o.id === action.orderId && !o.pickedUpAt ? { ...o, pickedUpAt: action.at, readyNotified: true } : o)),
      };
    case "order/notified": {
      const ids = new Set(action.orderIds);
      return { ...state, orders: state.orders.map((o) => (ids.has(o.id) ? { ...o, readyNotified: true } : o)) };
    }
    case "review/add": {
      const { review } = action;
      // Mỗi đơn chỉ được đánh giá một lần.
      if (review.orderId) {
        const order = state.orders.find((o) => o.id === review.orderId);
        if (!order || order.reviewId || !order.pickedUpAt) return state;
      }
      return {
        ...state,
        reviews: [review, ...state.reviews],
        orders: review.orderId ? state.orders.map((o) => (o.id === review.orderId ? { ...o, reviewId: review.id } : o)) : state.orders,
        userName: review.reviewer,
      };
    }
    case "ticket/purchased":
      return { ...state, tickets: [...state.tickets, action.ticket] };
    case "plan/update":
      return { ...state, plans: state.plans.map((p) => (p.id === action.plan.id ? action.plan : p)) };
    case "plan/reset":
      return { ...state, plans: DEFAULT_TICKET_PLANS };
    case "demo/reset":
      return initialState;
  }
}
