import katex from "katex";
import { describe, expect, it } from "vitest";
import { CURRICULUM_CHAPTERS } from "../src/data/curriculum";
import { generateQuestion, templatesOf } from "../src/engine/generator";
import { gradeQuestion } from "../src/engine/grader";
import { shuffleOptions } from "../src/engine/daily";
import { Difficulty } from "../src/types";

/**
 * Lời giải độc lập: chỉ đọc các số trong đề bài rồi giải bằng cách khác với bộ sinh
 * (thử lần lượt, thay ngược, đo trên tọa độ). `n` là các số trong đề theo thứ tự xuất hiện.
 */
type Solver = (n: number[], prompt: string) => number;

const only = (list: number[]): number => {
  if (list.length !== 1) throw new Error(`Cần đúng 1 nghiệm, thấy ${list.length}: ${list.slice(0, 5)}`);
  return list[0];
};
const range = (lo: number, hi: number) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
const ints = (ok: (x: number) => boolean, lo = -400, hi = 4000) => only(range(lo, hi).filter(ok));
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
const rad = (d: number) => (d * Math.PI) / 180;
type P = [number, number];
const angle = (a: P, o: P, b: P) => {
  const [ux, uy, vx, vy] = [a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1]];
  return (Math.acos((ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy))) * 180) / Math.PI;
};
const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const at = (deg: number, r = 1): P => [r * Math.cos(rad(deg)), r * Math.sin(rad(deg))];
/** Đọc hệ số từ một biểu thức bậc nhất hoặc bậc hai viết trong đề. */
const evalAt = (expr: string, x: number, y = 0) => {
  const js = expr
    .replace(/(\d)\s*([xy])/g, "$1*$2")
    .replace(/\^\{?(\d+)\}?/g, "**$1")
    .replace(/^\s*-\s*x\*\*2/, "0-x**2");
  return Function("x", "y", `return ${js}`)(x, y) as number;
};
const math = (prompt: string, re: RegExp) => prompt.match(re)!.slice(1);

const SOLVERS: Record<string, [Solver, Solver, Solver, Solver]> = {
  "g6-c1": [
    ([a, b, c]) => Array(b).fill(a).reduce((x, y) => x * y, 1) + c + c,
    ([a, b]) => Math.max(...range(1, Math.min(a, b)).filter((d) => a % d === 0 && b % d === 0)),
    ([a, b]) => range(1, a * b).find((m) => m % a === 0 && m % b === 0)!,
    ([lo, hi, a, b, r]) => only(range(lo, hi).filter((x) => x % a === r && x % b === r))
  ],
  "g6-c2": [
    ([a, b]) => a + b,
    ([a, b, c]) => a + b - c,
    ([k, d, rhs]) => ints((x) => k * x - d === rhs),
    ([a, k, b, c]) => ints((x) => a - k * (x - b) === c)
  ],
  "g6-c3": [
    ([m, n, v]) => (v / n) * m,
    ([total, pct]) => total * (1 - pct / 100),
    ([m, n, v]) => ints((x) => near((x / n) * m, v), 1),
    ([base, p, q]) => base * (1 + p / 100) * (1 - q / 100)
  ],
  "g6-c4": [
    ([a, b]) => a + b + a + b,
    ([a, b, h]) => a * h + ((b - a) * h) / 2,
    ([c, d]) => {
      const w = ints((x) => 2 * (x + x + d) === c, 1);
      return w * (w + d);
    },
    ([a, b, c]) => (a * b) / ((c / 100) * (c / 100))
  ],
  "g6-c5": [
    ([a, b]) => ints((x) => b + x === a, 0),
    ([n, k]) => ints((x) => near(x * n, 100 * k), 0, 100),
    ([n1, d1, n2, d2]) => {
      const all = [...Array(n1).fill(d1), ...Array(n2).fill(d2)] as number[];
      return all.reduce((x, y) => x + y, 0) / all.length;
    },
    ([k, m, k1, m1]) => ints((x) => near((k * m + x) / k1, m1))
  ],
  "g7-c1": [
    ([n]) => ints((x) => x * x === n, 0),
    ([a, two, b]) => Math.sqrt(a) + two * Math.sqrt(b),
    ([a, b]) => Math.min(...range(-100, 100).filter((x) => Math.abs(x - a) === b)),
    ([k, a, , sq]) => ints((x) => (k * x - a) ** 2 === sq, 1)
  ],
  "g7-c2": [
    ([a, p, q]) => ints((x) => near(x / a, p / q), 1),
    ([a, b, s]) => ints((x) => near(x / a, (s - x) / b), 1),
    ([n, d, m]) => ints((x) => m * x === n * d, 1),
    ([, , , a, b, c, , , diff]) => {
      const k = ints((x) => c * x - a * x === diff, 1);
      return a * k + b * k + c * k;
    }
  ],
  "g7-c3": [
    ([, , , x], p) => evalAt(math(p, /P\(x\) = (.+?)\$/)[0], x),
    (_n, p) => ints((x) => evalAt(math(p, /P\(x\) = (.+?)\$/)[0], x) === 0, -100, 100),
    (_n, p) => {
      const [c, r] = math(p, /mx ([+-] \d+)\$.*x = (\d+)\$/);
      return ints((m) => Number(r) ** 2 + m * Number(r) + Number(c.replace(" ", "")) === 0);
    },
    ([a, b, n]) => {
      let poly = [1];
      for (let i = 0; i < n; i++) {
        const next = Array(poly.length + 1).fill(0);
        poly.forEach((c, j) => {
          next[j] -= c * b;
          next[j + 1] += c * a;
        });
        poly = next;
      }
      return poly.reduce((x, y) => x + y, 0);
    }
  ],
  "g7-c4": [
    ([x]) => angle(at(x), [0, 0], at(180)),
    // B ở gốc, đường c nghiêng góc x; góc trong cùng phía tại B
    ([x]) => angle([-1, 0], [0, 0], at(x)),
    ([x]) => angle(at(0), [0, 0], at((x + 180) / 2)),
    ([x, y]) => {
      // O = (0,0); A phía trên bên trái, B phía dưới bên trái; Ax, By hướng sang phải
      const A: P = [-1 / Math.tan(rad(x)), 1];
      const B: P = [-1 / Math.tan(rad(y)), -1];
      expect(angle([A[0] + 1, 1], A, [0, 0])).toBeCloseTo(x, 6);
      expect(angle([B[0] + 1, -1], B, [0, 0])).toBeCloseTo(y, 6);
      return angle(A, [0, 0], B);
    }
  ],
  "g7-c5": [
    ([a, b]) => angle([0, 0], meet([0, 0], a, [1, 0], 180 - b), [1, 0]),
    ([a]) => angle(at(0), at(a), [0, 0]),
    ([ag]) => {
      const [A, B, C]: P[] = [[0, 3], [-2, 0], [5, 1]];
      const mid: P = [(B[0] + C[0]) / 2, (B[1] + C[1]) / 2];
      const G: P = [(A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3];
      return (ag * dist(A, mid)) / dist(A, G);
    },
    ([a]) => {
      const b = (180 - a) / 3; // chọn một tam giác bất kì có góc A đã cho
      const c = 180 - a - b;
      const I = meet([0, 0], b / 2, [1, 0], 180 - c / 2);
      return angle([0, 0], I, [1, 0]);
    }
  ],
  "g8-c1": [
    ([a]) => ((1 + a) ** 2 - (-1 + a) ** 2) / 2,
    ([a, , b]) => a * a - b * b,
    ([s, p]) => {
      const x = range(-60, 60).find((v) => v * (s - v) === p)!;
      return x * x + (s - x) * (s - x);
    },
    (_n, p) => Math.max(...range(-50, 50).map((x) => evalAt(math(p, /P = (.+?)\$/)[0], x)))
  ],
  "g8-c2": [
    (_n, p) => ints((x) => evalAt(math(p, /frac\{.+?\}\{(.+?)\}\$/)[0], x) === 0, -100, 100),
    ([, sq, a, x]) => (x * x - sq) / (x + a),
    ([, sq, a, c]) => ints((x) => x !== a && near((x * x - sq) / (x - a), c)),
    ([a, b]) => range(-300, 300).filter((x) => x !== b && Number.isInteger((x + a) / (x - b))).length
  ],
  "g8-c3": [
    (n, p) => evalAt(math(p, /y = (.+?)\$/)[0].replace(/^-x/, "-1*x"), n[n.length - 1]),
    (_n, p) => solveEq(p),
    (_n, p) => solveEq(p),
    ([v1, v2, T]) => ints((s) => near(s / v1 + s / v2, T), 1)
  ],
  "g8-c4": [
    ([a, b, c]) => ints((d) => a + b + c + d === 360, 1),
    ([am, mb, an]) => ints((nc) => near(am / (am + mb), an / (an + nc)), 1),
    ([am, mb, bc]) => {
      const [B, C]: P[] = [[am + mb, 0], [am + mb + bc * Math.cos(1), bc * Math.sin(1)]];
      const k = am / (am + mb);
      expect(dist(B, C)).toBeCloseTo(bc, 6);
      return dist([B[0] * k, B[1] * k], [C[0] * k, C[1] * k]);
    },
    ([c, b, a]) => {
      // B = (0,0), C = (a,0); D là điểm trên BC cách đều hai cạnh AB và AC
      const x = (c * c - b * b + a * a) / (2 * a);
      const h = Math.sqrt(c * c - x * x);
      return ints((d) => near((d * h) / c, ((a - d) * h) / b), 1);
    }
  ],
  "g8-c5": [
    ([a, b]) => ints((c) => c * c === a * a + b * b, 1),
    ([c, a]) => ints((b) => a * a + b * b === c * c, 1),
    ([m, n, s]) => {
      const area = (k: number) => 0.5 * (3 * k) * (7 * k);
      return (s * area(n)) / area(m);
    },
    ([ab, ac]) => {
      const f = (ab * ab) / (ab * ab + ac * ac); // H chia BC theo hình chiếu của A
      return dist([0, 0], [ab * (1 - f), ac * f]);
    }
  ],
  "g9-c1": [
    ([s, d]) => ints((x) => x - (s - x) === d),
    ([s, , d]) => ints((x) => 2 * x - (s - x) === d),
    ([a, b, e, c, d, f]) => only(range(-40, 40).filter((y) => range(-40, 40).some((x) => a * x + b * y === e && c * x - d * y === f))),
    ([n, p1, p2, total]) => ints((x) => x * p1 + (n - x) * p2 === total, 0, n)
  ],
  "g9-c2": [
    (_n, p) => {
      const expr = math(p, /sqrt\{(.+?)\}\$/)[0];
      return Math.min(...range(-100, 100).filter((x) => evalAt(expr, x) >= 0));
    },
    ([a, b, c]) => (Math.sqrt(a) + Math.sqrt(b)) / Math.sqrt(c),
    ([a, n]) => Math.sqrt((a - Math.sqrt(n)) ** 2) - Math.sqrt(n),
    (_n, p) => {
      const roots = [...p.matchAll(/sqrt\{(\d+)\}/g)].map((m) => Number(m[1]));
      return range(roots[0], roots[roots.length - 1] - 1).reduce((s, k) => s + 1 / (Math.sqrt(k) + Math.sqrt(k + 1)), 0);
    }
  ],
  "g9-c3": [
    (_n, p) => {
      const f = quad(p);
      const c = f(0);
      const a = (f(1) + f(-1)) / 2 - c;
      const b = (f(1) - f(-1)) / 2;
      return b * b - 4 * a * c;
    },
    (_n, p) => roots(p).reduce((x, y) => x + y, 0),
    (_n, p) => roots(p).reduce((x, y) => x + y * y, 0),
    (_n, p) => {
      const [s, d] = math(p, /x\^2 - (\d*)x \+ m.*= (\d+)\$/).map((v) => (v === "" ? 1 : Number(v)));
      const x1 = ints((x) => x - (s - x) === d);
      return x1 * (s - x1);
    }
  ],
  "g9-c4": [
    ([bc, sin]) => bc * Math.sin(Math.asin(sin)),
    ([len, deg], p) => (p.includes("thang dài") ? len * Math.cos(rad(deg)) : len * Math.sin(rad(deg))),
    ([eye, d, tan]) => eye + d * tan,
    ([tanA, m, tanB]) => ints((h) => near(h / tanA - h / tanB, m), 1)
  ],
  "g9-c5": [
    ([c]) => angle(at(0), at(c + 40 < 360 ? c + 40 : c + 10), at(c)),
    ([b]) => inscribedOpposite(b),
    ([r, om]) => {
      const c = r / om;
      return dist([om, 0], [r * c, r * Math.sqrt(1 - c * c)]);
    },
    ([x]) => {
      const half = 90 - x / 2; // tiếp điểm A, B ở hai phía của trục OM
      const [A, B] = [at(half), at(-half)];
      const M: P = [1 / Math.cos(rad(half)), 0];
      expect(angle(A, M, B)).toBeCloseTo(x, 6);
      return angle(A, at(180), B);
    }
  ]
};

/** Giao điểm hai tia xuất phát từ p và q với hướng cho trước (độ). */
function meet(p: P, dp: number, q: P, dq: number): P {
  const [u, v] = [at(dp), at(dq)];
  const k = ((q[0] - p[0]) * v[1] - (q[1] - p[1]) * v[0]) / (u[0] * v[1] - u[1] * v[0]);
  return [p[0] + k * u[0], p[1] + k * u[1]];
}
/** Dựng tứ giác nội tiếp ABCD có góc B cho trước, đo góc D. */
function inscribedOpposite(b: number): number {
  const arc = 2 * b; // cung AC không chứa B
  const [A, C] = [at(0), at(arc)];
  expect(angle(A, at(arc + (360 - arc) / 2), C)).toBeCloseTo(b, 6);
  return angle(A, at(arc / 3), C);
}
function solveEq(p: string): number {
  const [l, r] = math(p, /phương trình \$(.+?) = (.+?)\$/);
  return ints((x) => evalAt(l, x) === evalAt(r, x), -200, 200);
}
function quad(p: string) {
  const [e] = math(p, /\$([^$]*x\^2[^$]*) = 0\$/);
  return (x: number) => evalAt(e, x);
}
function roots(p: string): number[] {
  const f = quad(p);
  const r = range(-100, 100).filter((x) => f(x) === 0);
  expect(r).toHaveLength(2);
  return r;
}
const numbers = (prompt: string) =>
  (prompt.replace(/\{,\}/g, ".").replace(/_\d/g, "").match(/(?<![\d)}x] ?)-?\d+(?:\.\d+)?|\d+(?:\.\d+)?/g) || []).map(Number);
/** Bỏ số liệu, giữ số mũ viết liền sau dấu ^ (x^2 khác x^3 là hai dạng khác nhau). */
const shape = (prompt: string) => prompt.replace(/(?<!\^)[-+]? ?\d+/g, "#");

const LEVELS: Difficulty[] = [1, 2, 3, 4];
const ROUNDS = 150;

describe("Bài sinh tự động: 20 chương, 4 mức", () => {
  for (const ch of CURRICULUM_CHAPTERS)
    for (const d of LEVELS)
      it(`${ch.id} mức ${d}: đáp số khớp lời giải độc lập, phương án và lời giải hợp lệ`, () => {
        for (let i = 0; i < ROUNDS; i++) {
          const q = generateQuestion(ch.grade, ch.id, d, "mcq", 0);
          const label = `${q.prompt} → ${q.expectedNumeric}`;
          expect(SOLVERS[ch.id][d - 1](numbers(q.prompt), q.prompt), label).toBeCloseTo(q.expectedNumeric!, 6);
          expect(Number.isInteger(q.expectedNumeric), label).toBe(true);

          expect(new Set(q.options).size, label).toBe(4);
          expect(q.options![q.correctOptionIndex!]).toContain(String(q.expectedNumeric));
          expect(q.solutionSteps.length).toBeGreaterThanOrEqual(2);
          expect(q.solutionSteps.join(" "), label).toContain(String(Math.abs(q.expectedNumeric!)));

          const notes = q.commonMistakes!;
          expect(notes.length, label).toBeGreaterThanOrEqual(1);
          expect(notes.every((m) => m.value !== q.expectedNumeric)).toBe(true);

          const text = [q.prompt, q.hint!, q.finalAnswerDisplay, ...q.options!, ...q.solutionSteps, ...notes.map((m) => m.why)].join("\n");
          expect(text, label).not.toMatch(/undefined|NaN|Infinity|\$\{/);
          if (i < 15)
            for (const part of text.split("\n")) {
              expect(part.split("$").length % 2, part).toBe(1);
              part.split("$").forEach((tex, k) => k % 2 === 1 && katex.renderToString(tex, { throwOnError: true, strict: false }));
            }
        }
      });

  it("bốn mức trong một chương là bốn dạng khác nhau", () => {
    for (const ch of CURRICULUM_CHAPTERS) {
      // Xét mọi dạng của mọi mức (không chọn ngẫu nhiên), để kết quả không phụ thuộc lượt chạy.
      const byLevel = LEVELS.map((d) => new Set(templatesOf(ch.id, d).map((_, f) => shape(generateQuestion(ch.grade, ch.id, d, "mcq", f).prompt))));
      byLevel.forEach((a, i) => byLevel.slice(i + 1).forEach((b) => expect([...a].filter((x) => b.has(x)), ch.id).toEqual([])));
    }
  });
});

describe("Chỉ ra lỗi sai cụ thể", () => {
  it("nêu đúng lý do cho cả trắc nghiệm (kể cả khi đảo phương án) và điền đáp số", () => {
    for (const ch of CURRICULUM_CHAPTERS)
      for (const d of LEVELS) {
        const q = shuffleOptions(generateQuestion(ch.grade, ch.id, d, "mcq"));
        q.options!.forEach((o, i) => {
          const res = gradeQuestion(q, { selectedOptionIndex: i });
          const why = q.commonMistakes!.find((m) => m.option === o)?.why;
          expect(res.isCorrect).toBe(i === q.correctOptionIndex);
          if (why) expect(res.feedback).toContain(why);
        });
        const s = generateQuestion(ch.grade, ch.id, d, "short_answer");
        expect(gradeQuestion(s, { userAnswerText: String(s.expectedNumeric) }).isCorrect).toBe(true);
        const m = s.commonMistakes![0];
        const wrong = gradeQuestion(s, { userAnswerText: String(m.value) });
        expect(wrong.isCorrect).toBe(false);
        expect(wrong.feedback).toContain(m.why);
      }
  });

  it("nhận đáp số gõ kèm đơn vị bằng chữ nhưng không nhận nhầm biểu thức", () => {
    const q = { ...generateQuestion(6, "g6-c4", 4, "short_answer"), expectedNumeric: 300, acceptedAnswers: ["300"] };
    expect(gradeQuestion(q, { userAnswerText: "300 viên" }).isCorrect).toBe(true);
    expect(gradeQuestion(q, { userAnswerText: "300x" }).isCorrect).toBe(false);
    expect(gradeQuestion(q, { userAnswerText: "viên" }).isCorrect).toBe(false);
  });
});
