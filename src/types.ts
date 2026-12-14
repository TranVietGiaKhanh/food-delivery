export type Lang = "ja" | "vi";
export type Text = { ja: string; vi: string };

export interface MenuItem {
  id: string;
  name: Text;
  price: number;
  emoji: string;
  description?: Text;
}

export interface Ingredient {
  id: string;
  name: Text;
  origin: Text;
  supplier: Text;
  /** Giờ nhập hàng hôm nay, dạng "HH:mm" */
  receivedAt: string;
  checker: string;
}

export interface Stall {
  id: string;
  /** Chữ cái đầu của mã nhận đồ */
  code: string;
  name: Text;
  genre: Text;
  emoji: string;
  color: string;
  pickupPlace: Text;
  openHours: string;
  prepMinutes: number;
  menu: MenuItem[];
  ingredients: Ingredient[];
}

export interface Scores {
  price: number;
  taste: number;
  look: number;
  hygiene: number;
}

export interface Review {
  id: string;
  stallId: string;
  orderId?: string;
  /** Tài khoản đã viết (không có với đánh giá mẫu). */
  userId?: string;
  reviewer: string;
  createdAt: string;
  scores: Scores;
  comment?: string;
  photo?: string;
}

export interface CartLine {
  itemId: string;
  qty: number;
}

export interface Cart {
  stallId: string | null;
  lines: CartLine[];
}

export interface OrderLine {
  itemId: string;
  name: Text;
  emoji: string;
  price: number;
  qty: number;
}

export type PaymentMethod = "ticket" | "onPickup";
export type OrderStatus = "received" | "cooking" | "ready" | "pickedUp";

export interface TicketUsage {
  ticketId: string;
  meals: number;
}

export interface Order {
  id: string;
  stallId: string;
  code: string;
  lines: OrderLine[];
  total: number;
  pickupSlot: string;
  payment: PaymentMethod;
  ticketUsage: TicketUsage[];
  createdAt: string;
  pickedUpAt?: string;
  readyNotified?: boolean;
  reviewId?: string;
}

export interface TicketPlan {
  id: string;
  name: Text;
  meals: number;
  days: number;
  price: number;
}

export interface Ticket {
  id: string;
  planId: string;
  name: Text;
  totalMeals: number;
  remaining: number;
  purchasedAt: string;
  expiresAt: string;
}

export interface User {
  id: string;
  /** Tên đăng nhập: chữ thường, số, "." và "_" (3–20 ký tự), không trùng. */
  username: string;
  displayName: string;
  salt: string;
  passwordHash: string;
  createdAt: string;
}
