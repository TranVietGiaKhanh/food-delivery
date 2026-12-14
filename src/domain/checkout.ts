import type { Cart, Order, PaymentMethod, Stall, Ticket } from "../types";
import { cartLines, linesCount, linesTotal } from "./cart";
import { generatePickupCode, orderStatus } from "./orders";
import { isSlotStillValid, slotRemaining } from "./pickup";
import { consumeMeals } from "./tickets";

export class CheckoutError extends Error {
  constructor(public readonly code: "EMPTY_CART" | "NO_SLOT" | "SLOT_PASSED" | "SLOT_FULL") {
    super(code);
  }
}

export interface CheckoutInput {
  cart: Cart;
  stall: Stall;
  pickupSlot: string | null;
  payment: PaymentMethod;
  /** Mọi đơn trên máy (mọi tài khoản): dùng cho mã nhận đồ không trùng và sức chứa khung giờ. */
  orders: Order[];
  tickets: Ticket[];
  now: Date;
  id: string;
  rand?: () => number;
}

/**
 * Tạo đơn từ giỏ hàng. Trả về đơn mới và danh sách vé sau khi trừ suất (nếu trả bằng vé ăn).
 * Ném CheckoutError / TicketError nếu không hợp lệ; khi lỗi thì không thay đổi gì.
 */
export function buildOrder(input: CheckoutInput): { order: Order; tickets: Ticket[] } {
  const { cart, stall, pickupSlot, payment, orders, now } = input;
  const lines = cart.stallId === stall.id ? cartLines(cart, stall) : [];
  if (lines.length === 0) throw new CheckoutError("EMPTY_CART");
  if (!pickupSlot) throw new CheckoutError("NO_SLOT");
  if (!isSlotStillValid(new Date(pickupSlot), now, stall.prepMinutes)) throw new CheckoutError("SLOT_PASSED");
  if (slotRemaining(stall.id, new Date(pickupSlot), orders) < linesCount(lines)) throw new CheckoutError("SLOT_FULL");

  let tickets = input.tickets;
  let ticketUsage: Order["ticketUsage"] = [];
  if (payment === "ticket") {
    const res = consumeMeals(input.tickets, linesCount(lines), now);
    tickets = res.tickets;
    ticketUsage = res.usage;
  }
  const activeCodes = orders.filter((o) => orderStatus(o, now) !== "pickedUp").map((o) => o.code);
  const order: Order = {
    id: input.id,
    stallId: stall.id,
    code: generatePickupCode(stall.code, activeCodes, input.rand),
    lines,
    total: linesTotal(lines),
    pickupSlot,
    payment,
    ticketUsage,
    createdAt: now.toISOString(),
  };
  return { order, tickets };
}
