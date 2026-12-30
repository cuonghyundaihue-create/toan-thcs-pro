import { describe, expect, it } from "vitest";
import katex from "katex";
import { CURATED_QUESTIONS } from "../src/data/questionBank";
import { BANK_NUMBER_MISTAKES, BANK_OPTION_MISTAKES } from "../src/data/questionMistakes";
import questionHints from "../src/data/questionHints.json";
import { getChapterById } from "../src/data/curriculum";
import { gradeQuestion } from "../src/engine/grader";
import { buildProgressiveHints } from "../src/engine/hints";

const BANK = CURATED_QUESTIONS.filter((q) => /-t\d+$/.test(q.id));
const CORE = CURATED_QUESTIONS.filter((q) => !/-t\d+$/.test(q.id));
const HINTS = questionHints as Record<string, string>;
const GENERIC = "Đọc kỹ giả thiết, viết ra công thức liên quan trong chương này trước khi thay số.";

function renders(text: string) {
  const parts = text.split("$");
  expect(parts.length % 2, text).toBe(1);
  parts.filter((_, i) => i % 2 === 1).forEach((tex) => expect(() => katex.renderToString(tex, { throwOnError: true, strict: false }), text).not.toThrow());
}

/** Các số đứng riêng trong một đoạn chữ, đọc cả kiểu 2,5. */
const numbersIn = (text: string) => (text.replace(/(\d),(\d)/g, "$1.$2").match(/-?\d+(\.\d+)?/g) ?? []).map(Number);

describe("v1.0.13 — Lỗi hay mắc cho kho bổ sung", () => {
  it("phủ đủ 134 câu kho: 90 trắc nghiệm, 44 điền đáp số", () => {
    // Từ v1.0.14 kho có thêm câu t101–t115 (xem tests/v114.test.ts); ở đây đếm phần của v1.0.13.
    const v113 = BANK.filter((q) => !/-t1\d\d$/.test(q.id));
    expect(v113).toHaveLength(134);
    expect(v113.filter((q) => q.type === "mcq")).toHaveLength(90);
    expect(v113.filter((q) => q.type === "short_answer")).toHaveLength(44);
    const ids = new Set(BANK.map((q) => q.id));
    for (const id of [...Object.keys(BANK_OPTION_MISTAKES), ...Object.keys(BANK_NUMBER_MISTAKES)]) expect(ids.has(id), id).toBe(true);
  });

  it("mỗi phương án sai có lý do riêng và hiện ra khi chọn", () => {
    for (const q of BANK.filter((x) => x.type === "mcq")) {
      const notes = BANK_OPTION_MISTAKES[q.id];
      expect(notes, q.id).toHaveLength(4);
      expect(new Set(notes.filter(Boolean)).size, q.id).toBe(3);
      q.options!.forEach((_, i) => {
        const graded = gradeQuestion(q, { selectedOptionIndex: i });
        expect(graded.isCorrect, q.id).toBe(i === q.correctOptionIndex);
        expect(graded.mistakeNote, `${q.id} phương án ${i}`).toBe(notes[i] ?? undefined);
        if (i === q.correctOptionIndex) expect(notes[i], q.id).toBeNull();
        else expect(notes[i]!.trim().length, `${q.id} phương án ${i}`).toBeGreaterThan(10);
      });
    }
  });

  it("điền đáp số: giá trị sai thường gặp không được chấm đúng và có lời chỉ lỗi", () => {
    for (const q of BANK.filter((x) => x.type === "short_answer")) {
      const notes = BANK_NUMBER_MISTAKES[q.id];
      expect(notes?.length, q.id).toBeGreaterThan(0);
      expect(notes.length, q.id).toBeLessThanOrEqual(3);
      for (const ok of q.acceptedAnswers!) expect(gradeQuestion(q, { userAnswerText: ok }).isCorrect, `${q.id} ${ok}`).toBe(true);
      for (const [value, why] of notes) {
        expect(Math.abs(value - q.expectedNumeric!), `${q.id} ${value}`).toBeGreaterThan(1e-4);
        const graded = gradeQuestion(q, { userAnswerText: String(value) });
        expect(graded.isCorrect, `${q.id} ${value}`).toBe(false);
        expect(graded.mistakeNote, `${q.id} ${value}`).toBe(why);
      }
    }
  });

  it("mọi lời chỉ lỗi hiển thị được công thức", () => {
    for (const q of BANK) for (const m of q.commonMistakes ?? []) renders(m.why);
  });
});

describe("v1.0.13 — Gợi ý tầng 1 riêng cho câu gốc", () => {
  it("đủ 120 câu gốc, mỗi câu một gợi ý khác nhau, không còn gợi ý chung", () => {
    expect(CORE).toHaveLength(120);
    expect(Object.keys(HINTS).sort()).toEqual(CORE.map((q) => q.id).sort());
    expect(new Set(Object.values(HINTS)).size).toBe(120);
    for (const q of CORE) {
      expect(q.hint, q.id).toBe(HINTS[q.id]);
      expect(q.hint, q.id).not.toBe(GENERIC);
      renders(q.hint!);
    }
  });

  it("gợi ý không lộ đáp số: không nêu phương án đúng, không chứa đáp số trừ khi số đó có sẵn trong đề", () => {
    for (const q of CORE) {
      const hint = q.hint!;
      if (q.type === "mcq") expect(hint.includes(q.options![q.correctOptionIndex!]), q.id).toBe(false);
      if (q.expectedNumeric !== undefined) {
        const inPrompt = numbersIn(q.prompt).some((n) => Math.abs(n - q.expectedNumeric!) < 1e-9);
        const leaks = numbersIn(hint).some((n) => Math.abs(n - q.expectedNumeric!) < 1e-9);
        if (!inPrompt) expect(leaks, `${q.id}: ${hint}`).toBe(false);
      }
    }
  });

  it("tầng 1 trong app dùng gợi ý riêng của câu", () => {
    for (const q of CORE) {
      const tiers = buildProgressiveHints(q, getChapterById(q.chapterId));
      expect(tiers[0].content.startsWith(HINTS[q.id]), q.id).toBe(true);
    }
  });

  it("toàn bộ nội dung Tầng 1 hiện trong app (gợi ý + công thức chương) không lộ đáp số", () => {
    for (const q of CORE) {
      const content = buildProgressiveHints(q, getChapterById(q.chapterId))[0].content;
      const answer = (q.type === "mcq" ? q.options![q.correctOptionIndex!] : q.finalAnswerDisplay).replace(/\$/g, "").trim();
      if (answer.length >= 3) expect(content.replace(/\$/g, "").includes(answer), `${q.id}: ${content}`).toBe(false);
      if (q.expectedNumeric !== undefined) {
        const v = Math.abs(q.expectedNumeric);
        const inPrompt = numbersIn(q.prompt).some((n) => Math.abs(Math.abs(n) - v) < 1e-9);
        const leaks = numbersIn(content).some((n) => Math.abs(Math.abs(n) - v) < 1e-9);
        if (!inPrompt) expect(leaks, `${q.id}: ${content}`).toBe(false);
      }
    }
    // Hai câu bị lộ ở bản trước vì công thức chương nêu sẵn đáp số.
    const leaked = (id: string) => buildProgressiveHints(CORE.find((q) => q.id === id)!, getChapterById(CORE.find((q) => q.id === id)!.chapterId))[0].content;
    expect(leaked("q-g7c4-1")).not.toContain("180");
    expect(leaked("q-g9c4-2")).not.toMatch(/= ?1\b/);
  });

  it("công thức chương vẫn hiện ở Tầng 1 khi không chứa đáp số", () => {
    const shown = CORE.filter((q) => buildProgressiveHints(q, getChapterById(q.chapterId))[0].content.includes("Công thức trọng tâm"));
    expect(shown.length).toBeGreaterThan(60);
  });
});
