/** Lấy localStorage mà không ném lỗi: một số trình duyệt ném SecurityError ngay khi truy cập. */
export function safeLocalStorage(): Storage | undefined {
  try {
    return globalThis.localStorage ?? undefined;
  } catch {
    return undefined;
  }
}
