import { describe, expect, it } from "vitest";
import katex from "katex";
import { CURATED_QUESTIONS } from "../src/data/questionBank";
import { getChapterById } from "../src/data/curriculum";
import { gradeQuestion } from "../src/engine/grader";
import checks from "./bankChecks.json";

const BANK = CURATED_QUESTIONS.filter((q) => /-t\d+$/.test(q.id));
const CHECKS = checks as Record<string, string>;

/** Đọc một số từ phương án: "$-\\frac{9}{8}$", "$m = 3$", "$110^\\circ$", "5:3", "30 cm"... Không phải số thì trả về null. */
function readNumber(text: string): number | null {
  let s = text.replace(/\$/g, "").replace(/\\text\{[^}]*\}(\^2)?/g, "").replace(/\^\\circ|\\%|%/g, "").replace(/^\s*[a-zA-Z]\s*=/, "");
  s = s.replace(/\s*(cm|m|km|giờ|học sinh|mét|vòng|cây)?[²³]?\s*$/, "").replace(/,(?=\d)/g, ".").trim();
  const root = s.match(/^(-?\d+)\s*([+-])\s*(\d+)\\sqrt\{(\d+)\}$/);
  if (root) return +root[1] + (root[2] === "-" ? -1 : 1) * +root[3] * Math.sqrt(+root[4]);
  const frac = s.match(/^(-?)\\frac\{(-?\d+)\}\{(-?\d+)\}$/);
  if (frac) return ((frac[1] ? -1 : 1) * +frac[2]) / +frac[3];
  const ratio = s.match(/^(\d+)\s*:\s*(\d+)$/);
  if (ratio) return +ratio[1] / +ratio[2];
  return /^-?\d+(\.\d+)?$/.test(s) ? +s : null;
}

const solve = (id: string): number => new Function(`return ${CHECKS[id]};`)();
const plain = (s: string) => s.toLowerCase().replace(/[\s$.,;:?]/g, "");

describe("Kho câu theo tệp trong src/data/bank", () => {
  it("mã câu, chương, mức và cấu trúc hợp lệ", () => {
    expect(BANK.length).toBeGreaterThan(0);
    for (const q of BANK) {
      expect(getChapterById(q.chapterId), q.id).toBeTruthy();
      expect(q.id, q.id).toMatch(new RegExp(`^q-${q.chapterId.replace("-", "")}-t\\d{3,}$`));
      expect([1, 2, 3, 4], q.id).toContain(q.difficulty);
      expect(["mcq", "short_answer"], q.id).toContain(q.type);
      expect(q.solutionSteps.length, q.id).toBeGreaterThan(0);
      expect(q.hint, q.id).toBeTruthy();
    }
  });

  it("không trùng mã, không trùng đề trong toàn kho", () => {
    expect(new Set(CURATED_QUESTIONS.map((q) => q.id)).size).toBe(CURATED_QUESTIONS.length);
    const seen = new Map<string, string>();
    for (const q of CURATED_QUESTIONS) {
      const key = plain(q.prompt + (q.type === "mcq" ? [...q.options!].sort().join("|") : ""));
      expect(seen.get(key), q.id).toBeUndefined();
      seen.set(key, q.id);
    }
  });

  it("đáp số khớp với kết quả tính lại từ đề, và chỉ một phương án khớp", () => {
    for (const id of Object.keys(CHECKS)) expect(BANK.some((q) => q.id === id), id).toBe(true);
    for (const q of BANK) {
      if (q.type === "short_answer") {
        expect(CHECKS[q.id], q.id).toBeTruthy();
        expect(solve(q.id), q.id).toBeCloseTo(q.expectedNumeric!, 6);
        for (const ok of q.acceptedAnswers!) expect(gradeQuestion(q, { userAnswerText: ok }).isCorrect, `${q.id} ${ok}`).toBe(true);
        expect(gradeQuestion(q, { userAnswerText: String(q.expectedNumeric! + 1) }).isCorrect, q.id).toBe(false);
      } else {
        expect(new Set(q.options).size, q.id).toBe(4);
        expect(q.options![q.correctOptionIndex!], q.id).toBe(q.finalAnswerDisplay);
        if (!CHECKS[q.id]) continue;
        const values = q.options!.map(readNumber);
        expect(values[q.correctOptionIndex!], `${q.id}: không đọc được đáp án ${q.finalAnswerDisplay}`).not.toBeNull();
        const hits = values.flatMap((v, i) => (v !== null && Math.abs(v - solve(q.id)) < 1e-6 ? [i] : []));
        expect(hits, q.id).toEqual([q.correctOptionIndex]);
      }
    }
  });

  it("chữ và công thức hiển thị được, không còn lời nháp của người soạn", () => {
    for (const q of BANK) {
      for (const text of [q.prompt, q.finalAnswerDisplay, q.hint!, ...q.solutionSteps, ...(q.options ?? [])]) {
        expect(text, q.id).not.toMatch(/chờ đã|kiểm tra lại đề|sửa đề|lựa chọn \d|vị trí \d|options|prompt|undefined|relative/i);
        const parts = text.split("$");
        expect(parts.length % 2, `${q.id}: ${text}`).toBe(1);
        parts.forEach((part, i) => {
          if (i % 2) expect(() => katex.renderToString(part, { throwOnError: true, strict: false }), `${q.id}: ${text}`).not.toThrow();
          else expect(part, `${q.id}: ${text}`).not.toMatch(/\\|\^/);
        });
      }
    }
  });
});
