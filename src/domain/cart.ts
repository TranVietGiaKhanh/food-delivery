import type { Cart, OrderLine, Stall } from "../types";

export const EMPTY_CART: Cart = { stallId: null, lines: [] };
export const MAX_QTY = 20;

/** Thêm 1 phần món. Giỏ chỉ chứa món của một quầy: thêm món quầy khác thì giỏ được làm mới. */
export function addToCart(cart: Cart, stallId: string, itemId: string): Cart {
  const base = cart.stallId === stallId ? cart : { stallId, lines: [] };
  const existing = base.lines.find((l) => l.itemId === itemId);
  const lines = existing
    ? base.lines.map((l) => (l.itemId === itemId ? { ...l, qty: Math.min(MAX_QTY, l.qty + 1) } : l))
    : [...base.lines, { itemId, qty: 1 }];
  return { stallId, lines };
}

/** Đặt số lượng; 0 thì bỏ món khỏi giỏ, giỏ rỗng thì không còn gắn với quầy nào. */
export function setQty(cart: Cart, itemId: string, qty: number): Cart {
  const q = Math.max(0, Math.min(MAX_QTY, Math.floor(qty)));
  const lines = q === 0 ? cart.lines.filter((l) => l.itemId !== itemId) : cart.lines.map((l) => (l.itemId === itemId ? { ...l, qty: q } : l));
  return lines.length ? { ...cart, lines } : EMPTY_CART;
}

export function qtyOf(cart: Cart, itemId: string): number {
  return cart.lines.find((l) => l.itemId === itemId)?.qty ?? 0;
}

/** Chuyển giỏ thành dòng đơn hàng (chụp lại tên và giá tại thời điểm đặt). */
export function cartLines(cart: Cart, stall: Stall): OrderLine[] {
  return cart.lines.flatMap((l) => {
    const item = stall.menu.find((m) => m.id === l.itemId);
    return item ? [{ itemId: item.id, name: item.name, emoji: item.emoji, price: item.price, qty: l.qty }] : [];
  });
}

export const linesTotal = (lines: OrderLine[]) => lines.reduce((s, l) => s + l.price * l.qty, 0);
export const linesCount = (lines: { qty: number }[]) => lines.reduce((s, l) => s + l.qty, 0);
