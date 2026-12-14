import type { Review, Scores, Stall } from "../types";

export const SCORE_KEYS: (keyof Scores)[] = ["price", "taste", "look", "hygiene"];

export interface ScoreSummary extends Scores {
  overall: number;
  count: number;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

/** Điểm trung bình từng mục (làm tròn 1 chữ số). Không có đánh giá thì toàn 0. */
export function averageScores(reviews: Review[]): ScoreSummary {
  if (reviews.length === 0) return { price: 0, taste: 0, look: 0, hygiene: 0, overall: 0, count: 0 };
  const sum = { price: 0, taste: 0, look: 0, hygiene: 0 };
  for (const r of reviews) for (const k of SCORE_KEYS) sum[k] += r.scores[k];
  const avg = Object.fromEntries(SCORE_KEYS.map((k) => [k, round1(sum[k] / reviews.length)])) as unknown as Scores;
  const overall = round1(SCORE_KEYS.reduce((s, k) => s + sum[k], 0) / (reviews.length * SCORE_KEYS.length));
  return { ...avg, overall, count: reviews.length };
}

export function reviewsForStall(reviews: Review[], stallId: string): Review[] {
  return reviews.filter((r) => r.stallId === stallId).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

/** Danh sách quầy kèm điểm, xếp theo điểm vệ sinh cao nhất (bằng nhau thì theo điểm tổng). */
export function stallsByHygiene(stalls: Stall[], reviews: Review[]) {
  return stalls
    .map((stall) => ({ stall, summary: averageScores(reviews.filter((r) => r.stallId === stall.id)) }))
    .sort((a, b) => b.summary.hygiene - a.summary.hygiene || b.summary.overall - a.summary.overall || a.stall.code.localeCompare(b.stall.code));
}

export function isValidScores(s: Partial<Scores>): s is Scores {
  return SCORE_KEYS.every((k) => Number.isInteger(s[k]) && (s[k] as number) >= 1 && (s[k] as number) <= 5);
}
