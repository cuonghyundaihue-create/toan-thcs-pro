import { describe, expect, it } from "vitest";
import katex from "katex";
import { CURATED_QUESTIONS } from "../src/data/questionBank";
import { NUMBER_MISTAKES, OPTION_MISTAKES } from "../src/data/questionMistakes";
import { gradeQuestion } from "../src/engine/grader";

const range = (a: number, b: number) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const isPrime = (n: number) => n > 1 && range(2, n - 1).every((d) => n % d !== 0);
const deg = Math.PI / 180;
const { sqrt, abs, hypot } = Math;
/** Nghiệm nguyên duy nhất trong khoảng rộng, tìm bằng cách thử. */
const only = (ok: (n: number) => boolean, a = -500, b = 500) => {
  const found = range(a, b).filter(ok);
  expect(found).toHaveLength(1);
  return found[0];
};
/** Hai biểu thức bằng nhau tại nhiều giá trị. */
const same = (f: (x: number) => number, g: (x: number) => number) => [1.3, 2.7, -3.1, 7.9].every((x) => abs(f(x) - g(x)) < 1e-9);
/** Vị trí phương án duy nhất thỏa điều kiện. */
const pick = <T>(list: T[], ok: (v: T) => boolean) => {
  const hits = list.map((v, i) => (ok(v) ? i : -1)).filter((i) => i >= 0);
  expect(hits).toHaveLength(1);
  return hits[0];
};

/** Giải lại độc lập từ đề bài, không đọc đáp án trong kho. */
const NUMERIC: Record<string, () => number> = {
  "g6c1-1": () => 2 * 2 * 2 * 2 * 2,
  "g6c1-2": () => [11, 15, 21, 27].filter(isPrime)[0],
  "g6c1-3": () => 3 ** 2 * 4 - 2 ** 3 * 3,
  "g6c1-4": () => gcd(24, 36),
  "g6c1-5": () => Math.max(...range(1, 42).filter((k) => 24 % k === 0 && 18 % k === 0)),
  "g6c1-6": () => only((x) => 3 ** (x + 1) - 3 ** x === 162, 0, 20),
  "g6c2-1": () => -15 + -27,
  "g6c2-2": () => 0 - -2026,
  "g6c2-3": () => -12 * 5 + -12 * 5,
  "g6c2-4": () => only((x) => x + 18 === 5),
  "g6c2-5": () => -58 + 275 - (175 - 58),
  "g6c3-1": () => 18 / 24,
  "g6c3-2": () => 2 / 5 + 3 / 10,
  "g6c3-3": () => (3 / 4) * 60,
  "g6c3-4": () => (18 / 40) * 100,
  "g6c3-5": () => 2400000 - (2400000 * 15) / 100,
  "g6c3-6": () => range(1, 9).reduce((s, k) => s + 1 / (k * (k + 1)), 0),
  "g6c4-1": () => 14 / 2,
  "g6c4-2": () => (8 * 12) / 2,
  "g6c4-4": () => 15 + 9 + 15 + 9,
  "g6c4-5": () => (5 + 13) / 2,
  "g6c4-6": () => (40 - 2 - 2) * (25 - 2 - 2),
  "g6c5-2": () => 40 - 18,
  "g6c5-3": () => 12 / 20,
  "g6c5-4": () => (8 + 9 + 7 + 10) / 4,
  "g6c5-5": () => (42 / 50) * 100,
  "g6c5-6": () => 8.4 * 5 - 8 * 4,
  "g7c1-1": () => only((x) => x * x === 81, 0),
  "g7c1-2": () => abs(-7.5) + 2.5,
  "g7c1-3": () => 0.5 ** 3 * 2 ** 3,
  "g7c1-4": () => sqrt(36) + sqrt(64) - sqrt(25),
  "g7c1-5": () => {
    const roots = range(-50, 50).filter((x) => abs(2 * x - 1) === 5);
    expect(roots).toEqual([-2, 3]);
    return 3;
  },
  "g7c1-6": () => Math.min(...range(-100, 100).map((x) => abs(x - 3) + 2026)),
  "g7c2-1": () => only((x) => x * 3 === 6 * 5),
  "g7c2-2": () => 4 * 3,
  "g7c2-3": () => only((y) => 5 * (21 - y) === 2 * y),
  "g7c2-4": () => (8 * 6) / 12,
  "g7c2-5": () => (90 / (2 + 3 + 4)) * 4,
  "g7c3-1": () => Math.max(4, 2, 1, 0),
  "g7c3-2": () => 2 * 2 ** 2 - 3 * 2 + 1,
  "g7c3-3": () => only((x) => 4 * x + 12 === 0),
  "g7c3-4": () => ({ 2: 5, 3: -7, 1: 2, 0: 9 })[3]!,
  "g7c3-6": () => only((m) => 4 - 2 * m + 6 === 0),
  "g7c4-1": () => 180,
  "g7c4-2": () => 180 - (180 - 58),
  "g7c4-3": () => 180 - (180 - 72),
  "g7c4-4": () => 136 / 2,
  "g7c4-5": () => 60 + (180 - 60) / 2,
  "g7c4-6": () => 37 / 2 + (180 - 37) / 2,
  "g7c5-1": () => 180 - 50 - 60,
  "g7c5-2": () => 180 / 3,
  "g7c5-4": () => 15 - 15 / 3,
  "g7c5-5": () => 180 - 65 - 65,
  "g8c1-2": () => 51 * 51 - 49 * 49,
  "g8c1-4": () => 102 * 102 - 4 * 102 + 4,
  "g8c1-5": () => only((x) => x * x - 6 * x + 9 === 0),
  "g8c1-6": () => Math.min(...range(-100, 100).map((x) => x * x - 8 * x + 21)),
  "g8c2-2": () => (81 - 1) / (9 - 1),
  "g8c2-4": () => 200 / 103 + 6 / 103,
  "g8c2-5": () => (36 - 4) / (36 + 24 + 4),
  "g8c3-1": () => 3 * 1 - 5 - (3 * 0 - 5),
  "g8c3-2": () => only((x) => 5 * x - 15 === 0),
  "g8c3-4": () => only((x) => 4 * x - 8 === 0),
  "g8c3-5": () => only((x) => 3 * (x - 2) + 4 === 2 * x + 5),
  "g8c4-1": () => 2 * 180,
  "g8c4-2": () => 18 / 2,
  "g8c4-3": () => only((n) => 3 * n === 6 * 4),
  "g8c4-4": () => 360 - 80 - 110 - 70,
  "g8c4-5": () => (4 / 12) * 15,
  "g8c5-1": () => hypot(5, 12),
  "g8c5-2": () => 2 * 18,
  "g8c5-4": () => sqrt(5 ** 2 - 3 ** 2),
  "g8c5-5": () => (9 * 12) / hypot(9, 12),
  "g9c1-2": () => only((y) => 3 * 2 + y === 10),
  "g9c1-3": () => {
    const x = only((v) => 2 * v + (5 - v) === 8);
    return x * (5 - x);
  },
  "g9c1-4": () => only((x) => 3 * x - (5 - x) === 7),
  "g9c1-5": () => {
    const w = only((v) => 20 - v + 4 === 4 * (v - 4), 1, 19);
    return w * (20 - w);
  },
  "g9c2-2": () => only((x) => x ** 3 === 27) + sqrt(16),
  "g9c2-4": () => only((x) => 2 * x + 1 === 25),
  "g9c2-6": () => 1 / (sqrt(5) - 2) - 1 / (sqrt(5) + 2),
  "g9c3-2": () => (-6) ** 2 - 4 * 1 * 5,
  "g9c3-4": () => range(-20, 20).filter((x) => x * x - 5 * x + 4 === 0).reduce((s, x) => s + x * x, 0),
  "g9c3-6": () => only((m) => 4 * (m + 1) ** 2 - 4 * m * m > 0 && 2 * (m + 1) + m * m === 5),
  "g9c4-1": () => Math.sin(30 * deg),
  "g9c4-2": () => Math.sin(25 * deg) ** 2 + Math.cos(25 * deg) ** 2,
  "g9c4-3": () => 6 / 10,
  "g9c4-4": () => Math.tan(45 * deg) + 1 / Math.tan(45 * deg),
  "g9c4-5": () => Math.atan(6 / (6 * sqrt(3))) / deg,
  "g9c5-1": () => 180 / 2,
  "g9c5-2": () => 180 - 85,
  "g9c5-3": () => 110 / 2,
  "g9c5-4": () => 2 * 5,
  "g9c5-5": () => sqrt(10 ** 2 - 6 ** 2)
};

/** Trắc nghiệm có phương án không phải số: tính ra vị trí phương án đúng. */
const OPTION: Record<string, () => number> = {
  "g6c4-3": () => pick([(a: number) => a < 90, (a: number) => a === 90, (a: number) => a > 90 && a < 180, (a: number) => a === 180], (f) => f(125)),
  "g6c5-1": () => pick([[1], [2, 4, 6], [7], [6]], (faces) => !faces.some((f) => f >= 1 && f <= 6)),
  "g7c5-3": () => pick([[2, 3, 5], [3, 4, 6], [1, 2, 4], [4, 5, 10]], ([a, b, c]) => a + b > c),
  "g8c1-1": () => pick([[0, 9], [3, 9], [6, 9], [-6, 9]], ([b, c]) => same((x) => (x + 3) ** 2, (x) => x * x + b * x + c)),
  "g8c1-3": () => pick([[-4, -4], [4, 4], [-4, 4], [-8, 2]], ([p, q]) => same((x) => x * x - 16, (x) => (x + p) * (x + q))),
  "g8c2-1": () => pick([-1, 5, -5, 0], (x) => x - 5 === 0),
  "g8c2-3": () => {
    const [x, y] = [7, 5];
    return pick([(2 * x) / (3 * y), (3 * x) / (2 * y), (2 * y) / (3 * x), 2 / 3], (v) => abs(v - (6 * x * x * y) / (9 * x * y * y)) < 1e-9);
  },
  "g8c3-3": () => pick([[-2, 1], [2, -7], [1, 1], [2, 1]], ([a, b]) => a === 2 && b !== 1),
  "g8c5-3": () => pick([1 / 3, 1 / 6, 1 / 9, 3], (v) => abs(v - (1 / 3) ** 2) < 1e-9),
  "g9c1-1": () => pick([[3, 2], [2, 3], [4, 1], [1, 4]], ([x, y]) => x + y === 5 && x - y === 1),
  "g9c2-1": () =>
    pick([(x: number) => x > 4, (x: number) => x >= 4, (x: number) => x <= 4, (x: number) => x !== 4], (f) =>
      [3, 4, 5].every((x) => f(x) === !Number.isNaN(sqrt(x - 4)))
    ),
  "g9c2-3": () => pick([1, 2, 3, 0], (k) => abs(k * sqrt(3) - (sqrt(12) + sqrt(27) - sqrt(48))) < 1e-9),
  "g9c3-1": () => pick([[1, 1], [2, 4], [2, 8], [-1, -2]], ([x, y]) => y === 2 * x * x),
  "g9c3-3": () => {
    const [a, b] = range(-30, 30).filter((x) => x * x - 8 * x + 15 === 0);
    return pick([[-8, 15], [8, 15], [8, -15], [15, 8]], ([s, p]) => s === a + b && p === a * b);
  }
};

/** Câu tự luận có đáp án là nhiều giá trị hoặc biểu thức: các chuỗi phải có trong đáp án hiển thị. */
const DISPLAY: Record<string, () => string> = {
  "g6c2-6": () => `$n \\in \\{${range(-100, 100).filter((n) => n !== -1 && (n + 5) % (n + 1) === 0).join("; ")}\\}$`,
  "g7c2-6": () => {
    const k = only((v) => 8 * v + 12 * v - 15 * v === 10);
    return `$x = ${8 * k}, y = ${12 * k}, z = ${15 * k}$`;
  },
  "g7c3-5": () => `$${3 - 1}x^2 + ${4 + 5} > 0$ nên vô nghiệm`,
  "g8c2-6": () => `$x \\in \\{${range(-100, 100).filter((x) => x !== 2 && 5 % (x - 2) === 0).join("; ")}\\}$`,
  "g8c3-6": () => `$y = 2x + ${5 - 2 * 1}$`,
  "g9c1-6": () => {
    const hits = range(1, 30).flatMap((x) => range(1, 30).filter((y) => abs(1 / x + 1 / y - 5 / 6) < 1e-9 && abs(2 / x - 1 / y - 2 / 3) < 1e-9).map((y) => [x, y]));
    return `$(x; y) = (${hits[0][0]}; ${hits[0][1]})$`;
  },
  "g9c2-5": () => {
    expect(abs(3 - sqrt(10)) + sqrt(10)).toBeCloseTo(2 * sqrt(10) - 3, 9);
    return "$2\\sqrt{10} - 3$";
  },
  "g9c3-5": () => {
    for (const x of [3, 1 / 2]) expect(2 * x * x - 7 * x + 3).toBeCloseTo(0, 9);
    return "$x_1 = 3; x_2 = \\frac{1}{2}$";
  },
  "g9c4-6": () => {
    expect((3 / 5) ** 2 + (4 / 5) ** 2).toBeCloseTo(1, 9);
    return "$\\cos \\alpha = \\frac{4}{5}$, $\\tan \\alpha = \\frac{3}{4}$";
  }
};

/** Bài chứng minh thuần túy: không có đáp số để máy tính lại. */
const PROOFS = ["g7c5-6", "g8c4-6", "g8c5-6", "g9c5-6"];

/** Câu trong src/data/bank có mã dạng q-g6c1-t001 và được kiểm tra riêng ở bankFiles.test.ts. */
const CORE = CURATED_QUESTIONS.filter((q) => !/-t\d+$/.test(q.id));

describe("Kho câu biên soạn sẵn", () => {
  it("mọi câu đều được giải lại độc lập và khớp đáp án", () => {
    const missing: string[] = [];
    for (const q of CORE) {
      const id = q.id.slice(2);
      if (NUMERIC[id]) expect(NUMERIC[id](), q.id).toBeCloseTo(q.expectedNumeric!, 6);
      else if (OPTION[id]) expect(OPTION[id](), q.id).toBe(q.correctOptionIndex);
      else if (DISPLAY[id]) expect(q.finalAnswerDisplay, q.id).toBe(DISPLAY[id]());
      else if (!PROOFS.includes(id)) missing.push(q.id);
      if (q.expectedNumeric !== undefined && !NUMERIC[id]) missing.push(q.id);
    }
    expect(missing).toEqual([]);
  });

  it("trắc nghiệm: 4 phương án khác nhau, phương án đúng khớp đáp án, chấm đúng", () => {
    for (const q of CORE.filter((x) => x.type === "mcq")) {
      expect(new Set(q.options).size, q.id).toBe(4);
      expect(q.options![q.correctOptionIndex!], q.id).toBe(q.finalAnswerDisplay);
    }
  });

  it("mỗi phương án sai đều có lý do riêng và hiện ra khi chọn", () => {
    for (const q of CORE.filter((x) => x.type === "mcq")) {
      const notes = OPTION_MISTAKES[q.id];
      expect(notes, q.id).toHaveLength(4);
      q.options!.forEach((_, i) => {
        const graded = gradeQuestion(q, { selectedOptionIndex: i });
        expect(graded.isCorrect, q.id).toBe(i === q.correctOptionIndex);
        expect(graded.mistakeNote, `${q.id} phương án ${i}`).toBe(notes[i] ?? undefined);
        if (i !== q.correctOptionIndex) expect(notes[i], `${q.id} phương án ${i}`).toBeTruthy();
      });
    }
  });

  it("điền đáp số: đáp án đúng được nhận, lỗi hay mắc được chỉ ra", () => {
    for (const q of CORE.filter((x) => x.type === "short_answer")) {
      for (const ok of q.acceptedAnswers!) expect(gradeQuestion(q, { userAnswerText: ok }).isCorrect, q.id).toBe(true);
      expect(NUMBER_MISTAKES[q.id]?.length, q.id).toBeGreaterThan(0);
      for (const [value, why] of NUMBER_MISTAKES[q.id]) {
        const graded = gradeQuestion(q, { userAnswerText: String(value) });
        expect(graded.isCorrect, `${q.id} ${value}`).toBe(false);
        expect(graded.mistakeNote, `${q.id} ${value}`).toBe(why);
      }
    }
  });

  it("ghi chú lỗi không trỏ tới câu không tồn tại và công thức hiển thị được", () => {
    const ids = new Set(CORE.map((q) => q.id));
    for (const id of [...Object.keys(OPTION_MISTAKES), ...Object.keys(NUMBER_MISTAKES)]) expect(ids.has(id), id).toBe(true);
    const texts = CORE.flatMap((q) => [
      q.prompt, q.finalAnswerDisplay, ...q.solutionSteps, ...(q.options ?? []), ...(q.commonMistakes ?? []).map((m) => m.why)
    ]);
    for (const text of texts) {
      const parts = text.split("$");
      expect(parts.length % 2, text).toBe(1);
      parts.filter((_, i) => i % 2 === 1).forEach((tex) => expect(() => katex.renderToString(tex, { throwOnError: true, strict: false }), text).not.toThrow());
    }
  });
});
