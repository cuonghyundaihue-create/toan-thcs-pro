import { describe, expect, it } from "vitest";
import katex from "katex";
import { FLASHCARDS, GRADE7_FLASHCARDS, defaultFlashcardScope, flashcardsFor } from "../src/data/flashcards";
import { CURRICULUM_CHAPTERS, getChapterById } from "../src/data/curriculum";
import { PAPER_EXAMS } from "../src/data/paperExams";
import { cardStatus, rateCard, readCardProgress, selectCards, summarizeCards } from "../src/engine/flashcards";
import { createInitialDb, reviveDatabase } from "../src/services/storage";
import type { Grade } from "../src/types";

const card = (slug: string) => GRADE7_FLASHCARDS.find((c) => c.id.endsWith("-" + slug))!;
const day = (d: number) => new Date(2026, 11, d, 10, 0, 0);
const R = (s: string) => s.replace(/~/g, String.fromCharCode(92));
const angle = (n: number) => R(n + "^~circ");

describe("v1.0.12 — Thẻ ghi nhớ", () => {
  it("có mã duy nhất, phủ đủ 20 chương và mọi lớp", () => {
    expect(new Set(FLASHCARDS.map((c) => c.id)).size).toBe(FLASHCARDS.length);
    for (const ch of CURRICULUM_CHAPTERS) expect(FLASHCARDS.some((c) => c.chapterId === ch.id)).toBe(true);
    for (const c of FLASHCARDS) {
      expect(getChapterById(c.chapterId)?.grade).toBe(c.grade);
      expect(c.question.trim().length).toBeGreaterThan(0);
      expect(c.answer.trim().length).toBeGreaterThan(0);
    }
    expect(([6, 7, 8, 9] as Grade[]).reduce((n, g) => n + flashcardsFor(g, "all").length, 0)).toBe(FLASHCARDS.length);
  });

  it("mặc định lớp 7 là đúng các chương của kho đề Cuối kỳ 1", () => {
    expect(GRADE7_FLASHCARDS).toHaveLength(27);
    const final = flashcardsFor(7, defaultFlashcardScope(7));
    expect(final).toHaveLength(22);
    const exams = PAPER_EXAMS.filter((e) => e.grade === 7 && /cuối (học )?(kỳ|kì) 1/i.test(e.title));
    expect(exams.length).toBeGreaterThan(0);
    const chapters = [...new Set(exams.flatMap((e) => e.questions.map((q) => q.chapterId)))].sort();
    expect([...new Set(final.map((c) => c.chapterId))].sort()).toEqual(chapters);
    expect(flashcardsFor(7, "g7-c3")).toHaveLength(5);
    expect(defaultFlashcardScope(8)).toBe("all");
  });

  it("mọi công thức KaTeX hiển thị được và đủ dấu phân cách", () => {
    for (const c of FLASHCARDS) {
      for (const text of [c.question, c.answer, c.example, c.warning]) {
        const display = text.startsWith("$$") && text.endsWith("$$");
        if (!display) expect((text.match(/\$/g) || []).length % 2, c.id + ": " + text).toBe(0);
        const parts = display ? [text.slice(2, -2)] : text.split("$").filter((_, i) => i % 2 === 1);
        for (const p of parts) {
          expect(() => katex.renderToString(p, { throwOnError: true, strict: false }), c.id + ": " + p).not.toThrow();
        }
        expect(text).not.toContain(String.fromCharCode(92, 92) + "frac");
      }
    }
  });

  it("các ví dụ số học, tỉ lệ và đại số khớp phép tính độc lập", () => {
    expect(card("powers").example).toContain("2^" + (3 + 4));
    expect(card("powers").example).toContain("= " + Math.pow(3, 5 - 2));
    expect(card("integer-exponents").example).toContain(R("~frac{1}{" + Math.pow(2, 3) + "}"));
    expect(1 / (2 / 3)).toBeCloseTo(3 / 2);
    const abs = Array.from({ length: 41 }, (_, i) => i - 20).filter((x) => Math.abs(x) === 4);
    for (const x of abs) expect(card("absolute").example).toContain("$x = " + x + "$");
    expect(abs).toHaveLength(2);
    expect(card("sqrt").example).toContain(R("~sqrt{81} = " + Math.sqrt(81)));

    const x = 3 * 20 / 5;
    expect(card("proportion").example).toContain("x = " + x);
    const pairs: number[][] = [];
    for (let a = -50; a <= 50; a++) for (let b = -50; b <= 50; b++) if (a + b === 20 && 3 * a === 2 * b) pairs.push([a, b]);
    expect(pairs).toHaveLength(1);
    expect(card("series").example).toContain("x=" + pairs[0][0] + "$, $y=" + pairs[0][1] + "$");
    expect(card("split").example).toContain("15 và 20");
    expect([35 * 3 / 7, 35 * 4 / 7]).toEqual([15, 20]);

    const P = (v: number) => 4 * v ** 3 + 2 * v - 4 * v ** 3 + 7;
    expect(card("degree").example).toContain("$P(x) = 4x^3 + 2x - 4x^3 + 7 = 2x + 7$");
    for (let v = -5; v <= 5; v++) expect(P(v)).toBe(2 * v + 7);
    expect(card("value").example).toContain("P(1) = " + (2 * 1 - 6));
  });

  it("đối chiếu các phép biến đổi đa thức trên thẻ", () => {
    // Đọc chuỗi đa thức đơn giản và tính giá trị tại nhiều điểm.
    const evalPoly = (s: string, x: number): number => {
      let t = s.replace(/\s/g, "").replace(/\^(\d)/g, "^$1");
      t = t.replace(/(\d)x/g, "$1*x").replace(/\)\(/g, ")*(").replace(/\)x/g, ")*x").replace(/x\(/g, "x*(");
      t = t.replace(/x/g, "(" + x + ")").replace(/\^/g, "**");
      if (t.includes(":")) {
        const [dividend, divisor] = t.split(":");
        t = "(" + dividend + ")/(" + divisor + ")";
      }
      if (!/^[0-9.+\-*/() ]+$/.test(t)) throw new Error("Không tính được: " + s);
      return Function("return (" + t + ")")() as number;
    };
    for (const slug of ["add", "multiply", "divide"]) {
      const formula = card(slug).example.split("$")[1];
      const sides = formula.split("=");
      expect(sides.length).toBeGreaterThan(1);
      for (const x of [-4, -1, 1, 2, 5]) {
        for (const side of sides.slice(1)) expect(evalPoly(side, x), slug + ": " + formula).toBeCloseTo(evalPoly(sides[0], x));
      }
    }
  });

  it("các ví dụ hình học khớp phép tính độc lập", () => {
    expect(card("adjacent").example).toContain("$" + angle(180 - 70) + "$");
    expect(card("bisector").example).toContain(angle(84 / 2));
    expect(card("parallel").example).toContain("$" + angle(180 - 65) + "$");
    expect(card("recognize").example).toContain("$" + angle(120 + 60) + "$");
    expect(card("angles").example).toContain("là $" + angle(180 - 50 - 60) + "$");
    expect(card("angles").example).toContain("bằng $" + angle(50 + 60) + "$");
    const tri = (a: number, b: number, c: number) => a + b > c && a + c > b && b + c > a;
    expect(tri(3, 4, 6)).toBe(true);
    expect(tri(3, 4, 7)).toBe(false);
    expect(card("isosceles").example).toContain("=" + angle((180 - 80) / 2) + "$");

    const A = [0, 0], B = [9, 0], C = [0, 12];
    const M = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2];
    const G = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
    const dist = (p: number[], q: number[]) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    const ag = Math.round(dist(A, G) / dist(A, M) * 15);
    const gm = Math.round(dist(G, M) / dist(A, M) * 15);
    expect(card("centroid").example).toBe("Nếu $AM=15$ cm thì $AG=" + ag + "$ cm và $GM=" + gm + "$ cm.");
  });

  it("đọc được hồ sơ cũ mà không sửa dữ liệu", async () => {
    const db = await createInitialDb();
    const user = db.users[0];
    expect(user.flashcards).toBeUndefined();
    const revived = reviveDatabase(JSON.stringify(db))!;
    const u = revived.users[0];
    expect(u.flashcards).toBeUndefined();
    expect(summarizeCards(GRADE7_FLASHCARDS, u.flashcards, day(29))).toEqual({ total: 27, new: 27, review: 0, remembered: 0 });
    const next = { ...revived, users: [{ ...u, flashcards: rateCard(u.flashcards, GRADE7_FLASHCARDS[0].id, true, day(29)) }] };
    const again = reviveDatabase(JSON.stringify(next))!;
    expect(readCardProgress(again.users[0].flashcards, GRADE7_FLASHCARDS[0].id)?.remembered).toBe(true);
    expect(again.users[0].xp).toBe(u.xp);
    expect(again.users[0].completedChapterIds).toEqual(u.completedChapterIds);
    expect(again.submissions).toEqual(db.submissions);
  });

  it("hẹn lịch ôn 1, 3, 7, 14, 30 ngày và đưa thẻ quên về hôm nay", () => {
    const id = GRADE7_FLASHCARDS[0].id;
    let store = rateCard(undefined, id, true, day(29));
    expect(store[id].due).toBe("2026-12-30");
    for (const interval of [3, 7, 14, 30, 30]) {
      const [y, m, d] = store[id].due.split("-").map(Number);
      const due = new Date(y, m - 1, d, 9);
      expect(cardStatus(store, id, due)).toBe("review");
      store = rateCard(store, id, true, due);
      const [ny, nm, nd] = store[id].due.split("-").map(Number);
      expect((Date.UTC(ny, nm - 1, nd) - Date.UTC(y, m - 1, d)) / 86400000).toBe(interval);
    }
    store = rateCard(store, id, false, day(29));
    expect(store[id]).toMatchObject({ remembered: false, streak: 0, due: "2026-12-29" });
    store = rateCard(store, id, true, day(29));
    expect(store[id]).toMatchObject({ remembered: true, streak: 1, due: "2026-12-30" });
    store = rateCard(store, id, true, day(29));
    expect(store[id]).toMatchObject({ remembered: true, streak: 1, due: "2026-12-30" });
  });

  it("ưu tiên thẻ chưa nhớ, rồi thẻ đến hạn, rồi thẻ mới; tổng khớp chi tiết", () => {
    const cards = GRADE7_FLASHCARDS.slice(0, 5);
    let store: Record<string, unknown> = {};
    store = rateCard(store, cards[0].id, true, day(29));
    store = rateCard(store, cards[1].id, true, day(27));
    store = rateCard(store, cards[3].id, false, day(29));
    expect(selectCards(cards, store, "today", day(29)).map((c) => c.id)).toEqual([cards[3].id, cards[1].id, cards[2].id, cards[4].id]);
    expect(selectCards(cards, store, "weak", day(29)).map((c) => c.id)).toEqual([cards[3].id]);
    expect(selectCards(cards, store, "all", day(29))).toHaveLength(5);
    const s = summarizeCards(cards, store, day(29));
    expect(s).toEqual({ total: 5, new: 2, review: 2, remembered: 1 });
    expect(s.new + s.review + s.remembered).toBe(s.total);
  });

  it("giữ nguyên trường lạ và không làm thay đổi dữ liệu đầu vào", () => {
    const id = GRADE7_FLASHCARDS[0].id;
    const original = {
      unknownCard: { custom: 1 },
      [id]: { remembered: false, streak: 0, due: "2026-12-28", lastReviewed: "2026-12-28", note: "giữ lại" }
    };
    const copy = JSON.parse(JSON.stringify(original));
    const next = rateCard(original, id, true, day(29));
    expect(original).toEqual(copy);
    expect((next as Record<string, unknown>).unknownCard).toEqual({ custom: 1 });
    expect(next[id].note).toBe("giữ lại");
    expect(cardStatus({ [id]: { remembered: true, due: "bad" } }, id, day(29))).toBe("new");
    expect(() => rateCard("dữ liệu lạ", id, true, day(29))).toThrow();
  });
});
