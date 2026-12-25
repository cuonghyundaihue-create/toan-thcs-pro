import katex from "katex";
import { describe, expect, it } from "vitest";
import { CURRICULUM_CHAPTERS } from "../src/data/curriculum";
import { generateQuestion, templatesOf } from "../src/engine/generator";
import { gradeQuestion } from "../src/engine/grader";
import { Difficulty } from "../src/types";

/**
 * Lời giải độc lập cho dạng thứ hai của mỗi mức: chỉ đọc các số trong đề,
 * giải bằng cách khác với bộ sinh (đếm, thử lần lượt, dựng hình trên tọa độ).
 */
type Solver = (n: number[], prompt: string) => number;
type P = [number, number];

const range = (lo: number, hi: number) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);
const only = (ok: (x: number) => boolean, lo = -400, hi = 4000) => {
  const found = range(lo, hi).filter(ok);
  if (found.length !== 1) throw new Error(`Cần đúng 1 nghiệm, thấy ${found.length}: ${found.slice(0, 5)}`);
  return found[0];
};
const near = (a: number, b: number) => Math.abs(a - b) < 1e-6;
const total = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const rad = (d: number) => (d * Math.PI) / 180;
const at = (deg: number, r = 1): P => [r * Math.cos(rad(deg)), r * Math.sin(rad(deg))];
const dist = (a: P, b: P) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const angle = (a: P, o: P, b: P) => {
  const [ux, uy, vx, vy] = [a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1]];
  return (Math.acos((ux * vx + uy * vy) / (Math.hypot(ux, uy) * Math.hypot(vx, vy))) * 180) / Math.PI;
};
const area = (a: P, b: P, c: P) => Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) / 2;
/** Tam giác có góc A, B cho trước với A = (0,0), B = (1,0); trả về C. */
const apex = (A: number, B: number): P => {
  const h = 1 / (1 / Math.tan(rad(A)) + 1 / Math.tan(rad(B)));
  return [h / Math.tan(rad(A)), h];
};
/** Chân đường vuông góc hạ từ p xuống đường thẳng qua a, b. */
const foot = (p: P, a: P, b: P): P => {
  const k = ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / dist(a, b) ** 2;
  return [a[0] + k * (b[0] - a[0]), a[1] + k * (b[1] - a[1])];
};
/** Đọc một biểu thức của x trong đề thành hàm số. */
const fn = (expr: string) => {
  const js = expr
    .replace(/\^\{?(\d+)\}?/g, "**$1")
    .replace(/(\d)\s*x/g, "$1*x")
    .replace(/\)\s*\(/g, ")*(")
    .replace(/(^|[=(])\s*-\s*x/g, "$1-1*x");
  return Function("x", `return ${js}`) as (x: number) => number;
};
const find = (p: string, re: RegExp) => p.match(re)!.slice(1);
/** Đường thẳng y = ax + b viết trong đề. */
const lines = (p: string) => [...p.matchAll(/y = ([^$=]*x(?: [+-] \d+)?)\$/g)].map((m) => fn(m[1]));

const SOLVERS: Record<string, [Solver, Solver, Solver, Solver]> = {
  "g6-c1": [
    ([a, b]) => {
      let r = a;
      while (r >= b) r -= b;
      return r;
    },
    ([a, k, v]) => only((x) => (x + a) * k === v, 0),
    ([pens, books]) => pens / Math.max(...range(1, pens).filter((d) => pens % d === 0 && books % d === 0)),
    ([, N, a, b]) => range(1, N).filter((v) => v % a === 0 || v % b === 0).length
  ],
  "g6-c2": [
    ([a, b]) => a + b,
    ([a, b, c]) => total(Array(b).fill(a)) - c,
    ([a, b]) => total(range(a + 1, b - 1)),
    ([a, b]) => total(range(-300, 300).filter((n) => n !== b && Number.isInteger((n + a) / (n - b))))
  ],
  "g6-c3": [
    ([x]) => only((p) => near(p / 100, x), 0, 100),
    ([L, m, n]) => only((x) => near(x / L, 1 - m / n), 0),
    ([a, b]) => only((x) => near(x / a + x / b, 1), 1),
    ([pc, m, n, left]) => only((T) => near(T - (T * pc) / 100 - ((T - (T * pc) / 100) * m) / n, left), 1)
  ],
  "g6-c4": [
    ([a]) => total(Array(a).fill(a)),
    ([a, h]) => 2 * area([0, 0], [a, 0], [3, h]),
    ([S, , d]) => only((x) => near(4 * area([0, 0], [d / 2, 0], [0, x / 2]), S), 1),
    ([a, b, w]) => {
      let cells = 0;
      for (const x of range(-w, a + w - 1)) for (const y of range(-w, b + w - 1)) if (x < 0 || y < 0 || x >= a || y >= b) cells++;
      return cells;
    }
  ],
  "g6-c5": [
    ([a, p, b, q, c, r, min]) => [...Array(a).fill(p), ...Array(b).fill(q), ...Array(c).fill(r)].filter((v) => v >= min).length,
    ([n, k]) => only((x) => near(x * n, 100 * (n - k)), 0, 100),
    ([a, b, c, d, m]) => only((x) => near((a + b + c + d + x) / 5, m), 0, 10),
    ([x, y, z, n]) => only((k) => near((k * x + (n - k) * y) / n, z), 0, n)
  ],
  "g7-c1": [
    ([a, b]) => Math.max(a - b, b - a),
    ([b, m, , n, , k]) => only((x) => near(Math.log(b) * x, Math.log((b ** m * b ** n) / b ** k)), 0, 60),
    ([b, a, v]) => only((x) => b ** (x + a) === v, 0, 30),
    ([a, b]) => Math.min(...range(-100, 100).map((x) => Math.abs(x - a) + Math.abs(x - b)))
  ],
  "g7-c2": [
    ([x, y]) => only((k) => k * x === y, 1),
    ([x1, y1, x2]) => only((y) => x2 * y === x1 * y1, 1),
    ([a, b, P]) => {
      const x = only((v) => near(v * b, (P / 2 - v) * a), 1);
      return x * (P / 2 - x);
    },
    ([a, b, c, d]) => {
      const y = only((v) => a * (v + d) === b * v, 1);
      return y + d + y + (b * y) / c;
    }
  ],
  "g7-c3": [
    (_n, p) => fn(find(p, /gọn \$(.+?)\$/)[0])(1),
    (_n, p) => {
      const [f, g] = [fn(find(p, /A\(x\) = (.+?)\$/)[0]), fn(find(p, /B\(x\) = (.+?)\$/)[0])];
      const h = (x: number) => f(x) - g(x);
      return (h(1) - h(-1)) / 2;
    },
    (_n, p) => {
      const f = fn(find(p, /tích \$(.+?)\$/)[0]);
      return (f(1) + f(-1)) / 2 - f(0);
    },
    ([, a, b, c, r], p) => {
      const [A, B, C] = find(p, /x\^3 ([+-] \d*)x\^2 ([+-] \d*)x ([+-] \d+)/).map((v) => Number(/\d/.test(v) ? v.replace(" ", "") : `${v.trim()}1`));
      void [a, b, c, r];
      const root = Number(find(p, /cho \$x - (\d+)\$/)[0]);
      // Sơ đồ Horner
      return [A, B, C].reduce((acc, v) => acc * root + v, 1);
    }
  ],
  "g7-c4": [
    ([x]) => angle(at(180), [0, 0], at(180 + x)),
    ([x]) => angle(at(0), [0, 0], at(x / 2 + 180)),
    ([d]) => Math.max(...range(1, 179).filter((x) => Math.abs(x - (180 - x)) === d)),
    ([all, m]) => {
      const c = only((v) => v === m * (all - v), 1, all); // tia OA ở góc 0, OC ở góc c, OB ở góc all
      return angle(at(all), [0, 0], at(c / 2));
    }
  ],
  "g7-c5": [
    ([a, b]) => {
      const C = apex(a, b);
      return angle([1, 0], C, [2 * C[0], 2 * C[1]]);
    },
    ([b]) => angle([0, 0], [0, Math.tan(rad(b))], [1, 0]),
    ([x, y]) => {
      const ok = [[x, x, y], [y, y, x]].filter(([a, , c]) => 2 * a > c);
      expect(ok).toHaveLength(1);
      return total(ok[0]);
    },
    ([a]) => {
      const [A, B, C]: P[] = [[0, 0], at(0), at(a)];
      return angle(foot(B, A, C), B, C);
    }
  ],
  "g8-c1": [
    ([a]) => -((0 - a) * (0 + a)),
    ([a, , , , b]) => a * a + 2 * a * b + b * b,
    ([d, p]) => {
      const x = (d + Math.sqrt(d * d + 4 * p)) / 2;
      return x * x + (x - d) ** 2;
    },
    ([s, p]) => {
      const x = range(-60, 60).find((v) => v * (s - v) === p)!;
      return x ** 3 + (s - x) ** 3;
    }
  ],
  "g8-c2": [
    (_n, p) => {
      const [u, v, x] = find(p, /frac\{(.+?)\}\{(.+?)\}\$ tại \$x = (\d+)\$/);
      return fn(u)(Number(x)) / fn(v)(Number(x));
    },
    ([a, c, b, d, x]) => a / (x + c) + b / (x + d),
    (_n, p) => {
      const [u, v, k] = find(p, /frac\{(.+?)\}\{(.+?)\}\$ bằng \$(\d+)\$/);
      return only((x) => fn(v)(x) !== 0 && near(fn(u)(x) / fn(v)(x), Number(k)), -200, 200);
    },
    (_n, p) => {
      const [u, v] = find(p, /frac\{(\d+)\}\{(.+?)\}\$/);
      return Math.max(...range(-100, 100).map((x) => Number(u) / fn(v)(x)));
    }
  ],
  "g8-c3": [
    (_n, p) => lines(p)[0](0),
    (_n, p) => {
      const [e, x, y] = find(p, /y = (-?\d*x) \+ b\$ đi qua điểm \$M\((-?\d+); (-?\d+)\)/);
      return only((b) => fn(e)(Number(x)) + b === Number(y), -100, 100);
    },
    ([k, n, q]) => only((x) => k * x + n === q * (x + n), 1, 80),
    (_n, p) => {
      const [f, g] = lines(p);
      const [e] = find(p, /y = (-?\d*x) \+ m\$/);
      const x = only((v) => f(v) === g(v), -100, 100);
      return f(x) - fn(e)(x);
    }
  ],
  "g8-c4": [
    ([x]) => {
      const [A, B, D]: P[] = [[0, 0], [3, 0], at(x, 2)];
      return angle(A, B, [B[0] + D[0], B[1] + D[1]]);
    },
    ([P]) => {
      const [A, B, C]: P[] = [[0, 0], [4, 1], [2, 5]];
      const per = (a: P, b: P, c: P) => dist(a, b) + dist(b, c) + dist(c, a);
      return (P * per(A, [2, 0.5], [1, 2.5])) / per(A, B, C);
    },
    ([a, b]) => dist([a / 2, 0], [0, b / 2]),
    ([ab, cd, ac]) => only((x) => near(x * cd, (ac - x) * ab), 1)
  ],
  "g8-c5": [
    ([ab, de, bc]) => only((x) => near(ab / de, bc / x), 1),
    ([h, s, S]) => only((x) => near(Math.atan(h / s), Math.atan(x / S)), 1),
    ([c, base]) => {
      const p = (c + c + base) / 2; // công thức Heron
      return Math.sqrt(p * (p - c) * (p - c) * (p - base));
    },
    ([hb, hc]) => only((h) => near(angle([-hb, 0], [0, h], [hc, 0]), 90), 1)
  ],
  "g9-c1": [
    (_n, p) => {
      const [x, a, b, c] = find(p, /\((-?\d+); m\).*\$(\d+)x \+ (\d+)y = (-?\d+)\$/).map(Number);
      return only((m) => a * x + b * m === c, -100, 100);
    },
    ([k, s]) => only((y) => y % k === 0 && y / k + y === s, 0),
    ([s, q, r]) => only((x) => Math.floor(x / (s - x)) === q && x % (s - x) === r, 0, s - 1),
    ([s, t1, t2]) => only((w) => near(s / t1 - w, s / t2 + w), 0, 100)
  ],
  "g9-c2": [
    (_n, p) => only((x) => x ** 3 === Number(find(p, /\{(-?\d+)\}/)[0]), -50, 50),
    ([n, p]) => only((a) => a * a * p === n, 0),
    (_n, p) => {
      const [e, c] = find(p, /sqrt\{(.+?)\} = (\d+)\$/);
      return only((x) => fn(e)(x) >= 0 && near(Math.sqrt(fn(e)(x)), Number(c)), -300, 300);
    },
    (_n, p) => {
      const [k, c] = find(p, /x - (\d+)\\sqrt\{x\} ([+-] \d+)/).map((v) => Number(v.replace(" ", "")));
      return Math.min(...range(0, 400).map((u) => u * u - k * u + c)); // u là căn của x
    }
  ],
  "g9-c3": [
    (_n, p) => {
      const [e, x] = find(p, /y = (.+?)\$.*x = (-?\d+)\$/);
      return fn(e)(Number(x));
    },
    (_n, p) => {
      const f = fn(find(p, /trình \$(.+?) = 0\$/)[0]);
      const r = range(-50, 50).filter((x) => f(x) === 0);
      expect(r).toHaveLength(2);
      return r[0] * r[1];
    },
    ([d, S]) => only((x) => x * (x + d) === S, 1),
    (_n, p) => {
      const [l, q] = find(p, /y = (-?\d*x) \+ m\$.*y = (\d*x\^2)\$/);
      // m bằng giá trị nhỏ nhất của ax² - bx: khi đó đường thẳng chỉ chạm parabol
      return Math.min(...range(-100, 100).map((x) => fn(q)(x) - fn(l)(x)));
    }
  ],
  "g9-c4": [
    ([x]) => only((y) => near(Math.sin(rad(x)), Math.cos(rad(y))), 1, 89),
    ([ab, b, a]) => ab * Math.tan(Math.atan(b / a)),
    ([c, b, a]) => area([0, 0], [c, 0], at(a, b)),
    ([bc, u, v]) => apex((Math.atan(u) * 180) / Math.PI, (Math.atan(v) * 180) / Math.PI)[1] * bc
  ],
  "g9-c5": [
    ([x]) => {
      const cung = only((c) => near(angle(at(0), at(c / 2 + 180), at(c)), x), 1, 179);
      return cung;
    },
    ([r, d]) => {
      const x = only((h) => near(dist([d, h], [0, 0]), r), 1);
      return dist([d, x], [d, -x]);
    },
    ([r, n]) => {
      let s = 0; // chia hình quạt thành các tam giác nhỏ
      for (let i = 0; i < 20000; i++) s += (r * r * Math.sin(rad(n / 20000))) / 2;
      return Math.round((s / Math.PI) * 1000) / 1000;
    },
    ([a, b]) => only((r) => near(Math.abs(b * r + a * r - a * b) / Math.hypot(a, b), r) && r < Math.min(a, b) / 2, 1)
  ]
};

const numbers = (prompt: string) =>
  (prompt.replace(/\{,\}/g, ".").replace(/_\d/g, "").match(/(?<![\d)}x] ?)-?\d+(?:\.\d+)?|\d+(?:\.\d+)?/g) || []).map(Number);
const LEVELS: Difficulty[] = [1, 2, 3, 4];
const ROUNDS = 150;

describe("Dạng bài thứ hai của mỗi mức", () => {
  for (const ch of CURRICULUM_CHAPTERS)
    for (const d of LEVELS)
      it(`${ch.id} mức ${d}: đáp số khớp lời giải độc lập, lỗi hay mắc và lời giải hợp lệ`, () => {
        for (let i = 0; i < ROUNDS; i++) {
          const q = generateQuestion(ch.grade, ch.id, d, "mcq", 1);
          const label = `${q.prompt} → ${q.expectedNumeric}`;
          expect(SOLVERS[ch.id][d - 1](numbers(q.prompt), q.prompt), label).toBeCloseTo(q.expectedNumeric!, 5);
          expect(Number.isInteger(q.expectedNumeric), label).toBe(true);
          expect(new Set(q.options).size, label).toBe(4);
          expect(q.options![q.correctOptionIndex!]).toContain(String(q.expectedNumeric));
          expect(q.solutionSteps.length).toBeGreaterThanOrEqual(2);
          expect(q.solutionSteps.join(" "), label).toContain(String(q.expectedNumeric));
          const notes = q.commonMistakes!;
          expect(notes.length, label).toBeGreaterThanOrEqual(1);
          expect(notes.every((m) => m.value !== q.expectedNumeric)).toBe(true);
          const s = { ...q, type: "short_answer" as const };
          expect(gradeQuestion(s, { userAnswerText: String(q.expectedNumeric) }).isCorrect, label).toBe(true);

          const text = [q.prompt, q.hint!, q.finalAnswerDisplay, ...q.options!, ...q.solutionSteps, ...notes.map((m) => m.why)].join("\n");
          expect(text, label).not.toMatch(/undefined|NaN|Infinity|\$\{|-0\b|\+ -|- -/);
          if (i < 15)
            for (const part of text.split("\n")) {
              expect(part.split("$").length % 2, part).toBe(1);
              part.split("$").forEach((tex, k) => k % 2 === 1 && katex.renderToString(tex, { throwOnError: true, strict: false }));
            }
        }
      });

  it("mỗi dạng ra được ít nhất 10 đề khác nhau và không trùng dạng khác cùng mức", () => {
    for (const ch of CURRICULUM_CHAPTERS)
      for (const d of LEVELS) {
        const perForm = templatesOf(ch.id, d).map((_, form) => {
          const prompts = new Set<string>();
          for (let i = 0; i < 400 && prompts.size < 10; i++) prompts.add(generateQuestion(ch.grade, ch.id, d, "mcq", form).prompt);
          expect(prompts.size, `${ch.id} mức ${d} dạng ${form}`).toBe(10);
          return prompts;
        });
        const all = perForm.flatMap((s) => [...s]);
        expect(new Set(all).size, `${ch.id} mức ${d}`).toBe(all.length);
      }
  });
});
