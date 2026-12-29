/** Lịch ôn thẻ ghi nhớ, không phụ thuộc môn học. */
import type { Flashcard, FlashcardProgress } from "../types";

export type CardStatus = "new" | "review" | "remembered";
export type CardMode = "today" | "weak" | "all";

export const FLASHCARD_INTERVALS = [1, 3, 7, 14, 30];

function dayString(d: Date): string {
  return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
}

function addDays(now: Date, days: number): string {
  return dayString(new Date(now.getFullYear(), now.getMonth(), now.getDate() + days));
}

export function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function validDay(v: unknown): v is string {
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const [y, m, d] = v.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  return dayString(date) === v;
}

export function readCardProgress(store: unknown, id: string): FlashcardProgress | null {
  if (!isRecord(store) || !Object.prototype.hasOwnProperty.call(store, id)) return null;
  const p = store[id];
  if (!isRecord(p)) return null;
  if (typeof p.remembered !== "boolean" || typeof p.streak !== "number" || !Number.isInteger(p.streak) || p.streak < 0) return null;
  if (!validDay(p.due) || !validDay(p.lastReviewed)) return null;
  return p as FlashcardProgress;
}

export function cardStatus(store: unknown, id: string, now: Date = new Date()): CardStatus {
  const p = readCardProgress(store, id);
  if (!p) return "new";
  if (!p.remembered || p.due <= dayString(now)) return "review";
  return "remembered";
}

export function summarizeCards(cards: Flashcard[], store: unknown, now: Date = new Date()) {
  const result = { total: cards.length, new: 0, review: 0, remembered: 0 };
  for (const card of cards) result[cardStatus(store, card.id, now)]++;
  return result;
}

export function selectCards(cards: Flashcard[], store: unknown, mode: CardMode, now: Date = new Date()): Flashcard[] {
  if (mode === "all") return [...cards];
  const weak = cards.filter((c) => readCardProgress(store, c.id)?.remembered === false);
  if (mode === "weak") return weak;
  const weakIds = new Set(weak.map((c) => c.id));
  const due = cards.filter((c) => !weakIds.has(c.id) && cardStatus(store, c.id, now) === "review");
  const fresh = cards.filter((c) => cardStatus(store, c.id, now) === "new");
  return [...weak, ...due, ...fresh];
}

export function rateCard(
  store: unknown,
  id: string,
  remembered: boolean,
  now: Date = new Date()
): Record<string, FlashcardProgress> {
  if (store !== undefined && store !== null && !isRecord(store)) {
    throw new Error("Không ghi được tiến độ thẻ vì dữ liệu thẻ có định dạng không nhận ra.");
  }
  const base = isRecord(store) ? store : {};
  const old = Object.prototype.hasOwnProperty.call(base, id) ? base[id] : undefined;
  if (old !== undefined && !isRecord(old)) {
    throw new Error("Không ghi được tiến độ của thẻ này vì dữ liệu cũ có định dạng không nhận ra.");
  }
  const prev = readCardProgress(store, id);
  const today = dayString(now);
  let streak = 0;
  let due = today;
  if (remembered) {
    if (prev?.remembered && prev.lastReviewed === today && prev.due > today) {
      // Ôn lại cùng ngày không kéo dài khoảng cách ôn.
      streak = Math.max(1, prev.streak);
      due = prev.due;
    } else {
      streak = prev?.remembered ? prev.streak + 1 : 1;
      const days = FLASHCARD_INTERVALS[Math.min(streak, FLASHCARD_INTERVALS.length) - 1];
      due = addDays(now, days);
    }
  }
  const next: FlashcardProgress = {
    ...(isRecord(old) ? old : {}),
    remembered,
    streak,
    due,
    lastReviewed: today
  };
  return { ...base, [id]: next } as Record<string, FlashcardProgress>;
}

