import { describe, expect, it } from "vitest";
import { createHash } from "crypto";
import katex from "katex";
import { CURRICULUM_CHAPTERS, getChapterById, getChaptersByGrade } from "../src/data/curriculum";
import { createInitialDb, reviveDatabase } from "../src/services/storage";

const ex = (chapter: string, n: number) => getChapterById(chapter)!.workedExamples[n - 1];
const math = (s: string) => s.split("$").filter((_, i) => i % 2 === 1);
const B = String.fromCharCode(92);
const L = (s: string) => s.replace(/~/g, B);

// Chuyển biểu thức LaTeX số học/đa thức thành giá trị số để tính lại.
function evaluate(latex: string, x = 0): number {
  let s = latex.split(L("~left")).join("").split(L("~right")).join("").split(L("{,}")).join(".");
  const frac = new RegExp(L("~~frac") + "[{]([^{}]*)[}][{]([^{}]*)[}]");
  for (let i = 0; i < 10 && frac.test(s); i++) s = s.replace(frac, "(($1)/($2))");
  s = s
    .split(L("~cdot")).join("*")
    .replace(/[~^][{]([0-9]+)[}]/g, "**$1")
    .replace(/[~^]([0-9])/g, "**$1")
    .split("[").join("(").split("]").join(")")
    .split("x").join("(" + x + ")")
    .split(" ").join("");
  s = s.replace(/([0-9)])[(]/g, "$1*(");
  if (!/^[0-9.+*/() -]+$/.test(s)) throw new Error("Không tính được: " + latex + " -> " + s);
  return Function('"use strict"; return (' + s + ");")() as number;
}

const nums = (s: string) => (s.match(/[0-9]+/g) || []).map(Number);
const rhs = (s: string) => s.split("=").slice(1).join("=").trim();

describe("v1.0.11 — Ví dụ mẫu bổ sung lớp 7", () => {
  it("thêm 11 ví dụ cho 5 chương lớp 7 và giữ nguyên toàn bộ nội dung đã phát hành", () => {
    const g7 = getChaptersByGrade(7);
    expect(g7.map((c) => c.workedExamples.length)).toEqual([4, 4, 4, 4, 5]);
    expect(g7.reduce((n, c) => n + c.workedExamples.length - 2, 0)).toBe(11);
    const original = CURRICULUM_CHAPTERS.map((ch) => ({
      ...ch,
      workedExamples: ch.grade === 7 ? ch.workedExamples.slice(0, 2) : ch.workedExamples
    }));
    expect(createHash("sha256").update(JSON.stringify(original)).digest("hex"))
      .toBe("c3cf19a818692fc02c33d314e685bf949ea5f75f8340e56f2ce81940d1939695");
    const problems = CURRICULUM_CHAPTERS.flatMap((c) => c.workedExamples.map((e) => e.problem));
    expect(new Set(problems).size).toBe(problems.length);
  });

  it("chương 1: phân loại số hữu tỉ, số vô tỉ và so sánh", () => {
    const e = ex("g7-c1", 3);
    const listed = math(e.problem.split("số nào")[0]);
    expect(listed).toHaveLength(5);
    const rational: string[] = [];
    const irrational: string[] = [];
    for (const item of listed) {
      if (item.startsWith(L("~sqrt"))) {
        // Căn bậc hai của số tự nhiên là hữu tỉ khi và chỉ khi số đó là số chính phương.
        const n = nums(item)[0];
        (Number.isInteger(Math.sqrt(n)) ? rational : irrational).push(item);
      } else {
        expect(Number.isFinite(evaluate(item))).toBe(true);
        rational.push(item);
      }
    }
    const parts = e.answer.split(/ Số vô tỉ: | So sánh: /);
    expect(math(parts[0])).toEqual(rational);
    expect(math(parts[1])).toEqual(irrational);
    const [l, r] = math(parts[2])[0].split("<").map((v) => evaluate(v));
    expect(l).toBeLessThan(r);
    expect(l).toBeCloseTo(-0.75, 10);
    expect(r).toBeCloseTo(-2 / 3, 10);
  });

  it("chương 1: tính lại biểu thức lũy thừa và từng bước giải", () => {
    const e = ex("g7-c1", 4);
    const value = evaluate(rhs(math(e.problem)[0]));
    const answer = evaluate(rhs(math(e.answer)[0]));
    expect(answer).toBeCloseTo(value, 10);
    expect(value).toBeCloseTo(69 / 32, 10);
    for (const step of e.steps) for (const m of math(step)) {
      const chain = m.split("=").map((p) => p.trim()).filter((p) => p !== "A");
      const vals = chain.map((p) => evaluate(p));
      for (const v of vals) expect(v).toBeCloseTo(vals[0], 10);
    }
  });

  it("chương 2: giải tỉ lệ thức bằng cách dò và tính bài tỉ lệ thuận", () => {
    const e = ex("g7-c2", 3);
    const [left, right] = math(e.problem).find((m) => m.includes("="))!.split("=");
    const solutions: number[] = [];
    for (let x = -100; x <= 100; x++) {
      if (Math.abs(evaluate(left, x) - evaluate(right, x)) < 1e-10) solutions.push(x);
    }
    expect(solutions).toEqual([evaluate(rhs(math(e.answer)[0]))]);

    const d = ex("g7-c2", 4);
    const [distance, hours, target] = nums(d.problem);
    const speed = distance / hours;
    expect(nums(d.answer)[0]).toBe(speed * target);
  });

  it("chương 3: kiểm tra hiệu, tích, thương và bậc đa thức tại nhiều giá trị", () => {
    const e = ex("g7-c3", 3);
    const given = math(e.problem);
    const A = rhs(given[0]);
    const Bp = rhs(given[1]);
    const [result, degree] = math(e.answer);
    const f = (x: number) => evaluate(A, x) - evaluate(Bp, x);
    for (let x = -5; x <= 5; x++) expect(evaluate(result, x)).toBe(f(x));

    // Sai phân hữu hạn xác định bậc.
    let seq = Array.from({ length: 8 }, (_, i) => f(i));
    let deg = -1;
    for (let k = 0; k < 8; k++) {
      if (seq.some((v) => v !== 0)) deg = k;
      seq = seq.slice(1).map((v, i) => v - seq[i]);
    }
    expect(Number(degree)).toBe(deg);

    const m = ex("g7-c3", 4);
    const [product, dividend, divisor] = math(m.problem);
    const [p, q] = math(m.answer);
    for (const x of [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]) {
      expect(evaluate(p, x) + 0).toBe(evaluate(product, x) + 0);
      expect(evaluate(q, x) * evaluate(divisor, x)).toBe(evaluate(dividend, x));
    }
  });

  it("chương 4: kiểm tra góc kề bù, đối đỉnh bằng vectơ và điều kiện song song", () => {
    const e = ex("g7-c4", 3);
    const diff = nums(math(e.problem).find((m) => m.includes(L("~circ")))!)[0];
    const [a, b, c] = math(e.answer).map((m) => nums(rhs(m))[0]);
    expect(a + b).toBe(180);
    expect(a - b).toBe(diff);
    const vec = (deg: number) => [Math.cos(deg * Math.PI / 180), Math.sin(deg * Math.PI / 180)];
    const angle = (u: number[], v: number[]) =>
      Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))) * 180 / Math.PI;
    expect(angle(vec(0), vec(a))).toBeCloseTo(a, 8);
    expect(angle(vec(180), vec(a + 180))).toBeCloseTo(c, 8);
    expect(angle(vec(a), vec(180))).toBeCloseTo(b, 8);

    const p = ex("g7-c4", 4);
    const pair = math(p.problem).filter((m) => m.includes(L("~circ"))).map((m) => m.split("^").join("").split(L("~circ")).join(""));
    expect(pair).toHaveLength(2);
    const found: number[] = [];
    for (let x = -100; x <= 100; x++) {
      const [u, v] = pair.map((m) => evaluate(m, x));
      if (u > 0 && u < 180 && Math.abs(u - v) < 1e-10) found.push(x);
    }
    const ans = math(p.answer);
    expect(found).toEqual([Number(rhs(ans[0]))]);
    expect(evaluate(pair[0], found[0])).toBe(nums(ans[1])[0]);
    expect(ans[2]).toBe("1");
  });

  it("chương 5: kiểm tra góc ngoài, tam giác bằng nhau bằng tọa độ và bất đẳng thức tam giác", () => {
    const e = ex("g7-c5", 3);
    const [A, Bang] = math(e.problem).filter((m) => m.includes("=")).map((m) => nums(rhs(m))[0]);
    const [outer, inner] = math(e.answer).map((m) => nums(rhs(m))[0]);
    expect(inner).toBe(180 - A - Bang);
    expect(outer + inner).toBe(180);

    const c = ex("g7-c5", 4);
    const rad = (d: number) => d * Math.PI / 180;
    const given = math(c.problem);
    const CA = nums(given.find((m) => m.startsWith(L("~widehat{A} =")))!).at(-1)!;
    const BC = nums(rhs(given.find((m) => m.startsWith("BC ="))!))[0];
    const CB = nums(rhs(given.find((m) => m.startsWith(L("~widehat{B} =")))!))[0];
    // Dựng tam giác từ góc A, góc B và cạnh BC.
    const CC = 180 - CA - CB;
    const AB = BC * Math.sin(rad(CC)) / Math.sin(rad(CA));
    const AC = BC * Math.sin(rad(CB)) / Math.sin(rad(CA));
    const pA = [0, 0];
    const pB = [AB, 0];
    const pC = [AC * Math.cos(rad(CA)), AC * Math.sin(rad(CA))];
    const dist = (u: number[], v: number[]) => Math.hypot(u[0] - v[0], u[1] - v[1]);
    expect(dist(pB, pC)).toBeCloseTo(BC, 8);
    // Tam giác thứ hai: xoay và tịnh tiến tam giác thứ nhất.
    const move = (p: number[]) => [-p[1] + 3, p[0] - 2];
    const [pD, pE, pF] = [pA, pB, pC].map(move);
    const at = (o: number[], u: number[], v: number[]) => {
      const a = [u[0] - o[0], u[1] - o[1]], b = [v[0] - o[0], v[1] - o[1]];
      return Math.acos((a[0] * b[0] + a[1] * b[1]) / (Math.hypot(...a) * Math.hypot(...b))) * 180 / Math.PI;
    };
    const ans = math(c.answer);
    const ef = nums(rhs(ans.find((m) => m.startsWith("EF"))!))[0];
    const E = nums(rhs(ans.find((m) => m.startsWith(L("~widehat{E}")))!))[0];
    const F = nums(rhs(ans.find((m) => m.startsWith(L("~widehat{F}")))!))[0];
    expect(dist(pE, pF)).toBeCloseTo(ef, 8);
    expect(at(pE, pD, pF)).toBeCloseTo(E, 8);
    expect(at(pF, pD, pE)).toBeCloseTo(F, 8);

    const t = ex("g7-c5", 5);
    const [u, v] = math(t.problem).filter((m) => m.includes("=")).map((m) => nums(rhs(m))[0]);
    const possible: number[] = [];
    for (let w = 1; w <= 100; w++) {
      if (u + v > w && u + w > v && v + w > u) possible.push(w);
    }
    const ta = math(t.answer);
    expect(nums(ta[0])).toEqual(possible);
    expect(nums(ta[1])[0]).toBe(Math.max(...possible.map((w) => u + v + w)));
  });

  it("mọi công thức trong bài học lớp 7 hiển thị hợp lệ và mỗi ví dụ có lời giải đầy đủ", () => {
    for (const ch of getChaptersByGrade(7)) {
      for (const e of ch.workedExamples) {
        expect(e.steps.length).toBeGreaterThanOrEqual(2);
        for (const text of [e.title, e.problem, ...e.steps, e.answer]) {
          expect(text.trim().length).toBeGreaterThan(0);
          const parts = text.split("$");
          expect(parts.length % 2, text).toBe(1);
          for (const m of math(text)) {
            expect(() => katex.renderToString(m, { throwOnError: true, strict: false }), m).not.toThrow();
          }
        }
      }
    }
  });

  it("giữ tiến độ học cũ của học sinh sau khi bổ sung ví dụ", async () => {
    const old = JSON.parse(JSON.stringify(await createInitialDb()));
    old.users[0].grade = 7;
    old.users[0].completedChapterIds = ["g7-c1", "g7-c2", "g7-c4", "g7-c5"];
    old.users[0].truongLa = "giữ nguyên";
    const restored = reviveDatabase(JSON.stringify(old))!;
    expect(restored).not.toBeNull();
    expect(restored.users[0].completedChapterIds).toEqual(old.users[0].completedChapterIds);
    expect(restored.users[0].xp).toBe(old.users[0].xp);
    expect((restored.users[0] as unknown as Record<string, unknown>).truongLa).toBe("giữ nguyên");
    expect(restored.submissions).toEqual(old.submissions);
    for (const id of restored.users[0].completedChapterIds) {
      expect(getChapterById(id)!.workedExamples.length).toBeGreaterThan(2);
    }
  });
});
