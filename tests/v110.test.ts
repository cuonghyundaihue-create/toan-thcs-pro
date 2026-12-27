import { describe, expect, it } from "vitest";
import katex from "katex";
import { PAPER_EXAMS, paperQuestionById } from "../src/data/paperExams";
import { filterPaperExams } from "../src/engine/paperExam";

const grade7 = PAPER_EXAMS.filter((e) => e.grade === 7);
const added = grade7.filter((e) => /^de-g7-\w+-\d+$/.test(e.id));

describe("v1.0.10 — Bổ sung đề Toán lớp 7", () => {
  it("có 34 đề lớp 7 và tổng cộng 59 đề", () => {
    expect(grade7.length).toBeGreaterThanOrEqual(32);
    expect(grade7).toHaveLength(34);
    expect(PAPER_EXAMS).toHaveLength(59);
    expect(added).toHaveLength(26);
  });

  it("ưu tiên Cuối kỳ 1 và bổ sung cho mọi kỳ của lớp 7", () => {
    const counts = Object.fromEntries(
      ["gk1", "ck1", "gk2", "ck2", "hsg1", "hsg2", "hsg3", "nc"].map((t) => [
        t, grade7.filter((e) => e.term === t).length
      ])
    );
    expect(counts).toEqual({ gk1: 5, ck1: 15, gk2: 3, ck2: 3, hsg1: 2, hsg2: 2, hsg3: 2, nc: 2 });
    const final1 = filterPaperExams(PAPER_EXAMS, { grade: 7, term: "ck1", school: "all", level: "all", search: "" });
    expect(final1).toHaveLength(15);
    expect(new Set(final1.map((e) => e.level))).toEqual(new Set(["basic", "advanced", "specialized"]));
  });

  it("giữ nguyên mã các đề cũ và tìm được câu hỏi mới trong sổ tay", () => {
    for (const t of ["gk1", "ck1", "gk2", "ck2", "hsg1", "hsg2", "hsg3", "nc"]) {
      expect(PAPER_EXAMS.some((e) => e.id === "de-g7-" + t)).toBe(true);
    }
    for (const e of added) for (const q of e.questions) {
      expect(paperQuestionById(q.id)?.prompt).toBe(q.prompt);
    }
  });

  it("đề mới không trùng lặp và có trắc nghiệm cùng tự luận", () => {
    const prompts = PAPER_EXAMS.flatMap((e) => e.questions.map((q) => q.prompt.normalize("NFC").replace(/\s+/g, " ").trim().toLowerCase()));
    expect(new Set(prompts).size).toBe(prompts.length);
    for (const e of added) {
      expect(e.questions[0].prompt.startsWith("Trắc nghiệm.")).toBe(true);
      for (const letter of ["A", "B", "C", "D"]) expect(e.questions[0].prompt).toContain(letter + ". ");
      expect(e.questions.slice(1).every((q) => !q.prompt.startsWith("Trắc nghiệm."))).toBe(true);
    }
  });

  it("mọi đề có tổng điểm và tổng barem đúng 10 điểm", () => {
    for (const e of PAPER_EXAMS) {
      const quarter = (n: number) => Math.round(n * 4);
      expect(e.questions.reduce((n, q) => n + quarter(q.points), 0), e.id).toBe(40);
      expect(e.questions.flatMap((q) => q.rubric).reduce((n, c) => n + quarter(c.points), 0), e.id).toBe(40);
      for (const q of e.questions) {
        expect(q.rubric.reduce((n, c) => n + quarter(c.points), 0), q.id).toBe(quarter(q.points));
        for (const c of q.rubric) expect([0.25, 0.5], c.id).toContain(c.points);
      }
    }
  });

  it("tất cả công thức trong toàn bộ kho đề hợp lệ với KaTeX", () => {
    let count = 0;
    for (const e of PAPER_EXAMS) for (const q of e.questions) {
      for (const text of [q.prompt, q.answer, ...q.steps, ...q.rubric.map((c) => c.label)]) {
        const parts = text.split("$");
        expect(parts.length % 2, q.id + ": " + text).toBe(1);
        for (let i = 1; i < parts.length; i += 2) {
          expect(parts[i].trim().length, q.id).toBeGreaterThan(0);
          expect(() => katex.renderToString(parts[i], { throwOnError: true, strict: false }), q.id + ": " + parts[i]).not.toThrow();
          count++;
        }
      }
    }
    expect(count).toBeGreaterThan(0);
  });
});
