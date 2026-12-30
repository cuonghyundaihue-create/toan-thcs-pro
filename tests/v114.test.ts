import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CURATED_QUESTIONS } from "../src/data/questionBank";
import { CURRICULUM_CHAPTERS } from "../src/data/curriculum";
import { BANK_NUMBER_MISTAKES, BANK_OPTION_MISTAKES } from "../src/data/questionMistakes";
import { checkGeoFigure, figureNumbers, fnValue, angleDeg, dist, labelNumber, hasInteriorPoint } from "../src/engine/figure";
import { QuestionFigure } from "../src/components/QuestionFigure";
import type { GeoFigure } from "../src/types";

const NEW = CURATED_QUESTIONS.filter((q) => /-t1\d\d$/.test(q.id));
const numbersIn = (text: string) => (text.replace(/(\d),(\d)/g, "$1.$2").match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
const has = (list: number[], v: number) => list.some((n) => Math.abs(Math.abs(n) - Math.abs(v)) < 1e-9);

/** Giá trị số của phương án đúng (cùng cách đọc như tests/bankFiles.test.ts, rút gọn). */
function answerValue(q: (typeof NEW)[number]): number | null {
  if (q.type === "short_answer") return q.expectedNumeric!;
  let s = q.options![q.correctOptionIndex!].replace(/\$/g, "").replace(/\\text\{[^}]*\}(\^2)?/g, "").replace(/\^\\circ|\\%|%/g, "").replace(/^\s*[a-zA-Z]\s*=/, "");
  s = s.replace(/\s*(cm|m|km|giờ|học sinh|mét|vòng|cây)?[²³]?\s*$/, "").replace(/,(?=\d)/g, ".").trim();
  const frac = s.match(/^(-?)\\frac\{(-?\d+)\}\{(-?\d+)\}$/);
  if (frac) return ((frac[1] ? -1 : 1) * +frac[2]) / +frac[3];
  return /^-?\d+(\.\d+)?$/.test(s) ? +s : null;
}

describe("v1.0.14 — 300 câu kho mới", () => {
  it("đủ 300 câu: 15 câu mỗi chương cho cả 20 chương, mỗi chương đủ 4 mức theo 4/5/4/2", () => {
    expect(NEW).toHaveLength(300);
    expect(CURRICULUM_CHAPTERS).toHaveLength(20);
    for (const ch of CURRICULUM_CHAPTERS) {
      const list = NEW.filter((q) => q.chapterId === ch.id);
      expect(list.map((q) => q.id).sort(), ch.id).toEqual(Array.from({ length: 15 }, (_, i) => `q-${ch.id.replace("-", "")}-t${101 + i}`));
      expect([1, 2, 3, 4].map((d) => list.filter((q) => q.difficulty === d).length), ch.id).toEqual([4, 5, 4, 2]);
    }
    expect(NEW.filter((q) => q.type === "mcq")).toHaveLength(181);
    expect(NEW.filter((q) => q.type === "short_answer")).toHaveLength(119);
  });

  it("mỗi câu mới có lời giải, gợi ý riêng và lỗi hay mắc", () => {
    for (const q of NEW) {
      expect(q.solutionSteps.length, q.id).toBeGreaterThan(0);
      expect(q.hint, q.id).toBeTruthy();
      if (q.type === "mcq") expect(BANK_OPTION_MISTAKES[q.id]?.filter(Boolean), q.id).toHaveLength(3);
      else expect(BANK_NUMBER_MISTAKES[q.id]?.length, q.id).toBeGreaterThan(0);
    }
    expect(new Set(NEW.map((q) => q.hint)).size).toBe(300);
  });

  it("gợi ý không lộ đáp số và không nêu phương án đúng", () => {
    for (const q of NEW) {
      if (q.type === "mcq") expect(q.hint!.includes(q.options![q.correctOptionIndex!]), q.id).toBe(false);
      const v = answerValue(q);
      if (v !== null && !has(numbersIn(q.prompt), v)) expect(has(numbersIn(q.hint!), v), `${q.id}: ${q.hint}`).toBe(false);
    }
  });

  it("thuật ngữ theo SGK 2018 trong câu mới", () => {
    for (const q of NEW) {
      const all = [q.prompt, q.hint!, ...q.solutionSteps, ...(q.options ?? []), ...(q.commonMistakes ?? []).map((m) => m.why)].join(" ");
      expect(all, q.id).not.toMatch(/định lý|Vi-ét|Pitago|Talet/i);
    }
  });
});

describe("v1.0.14 — Hình vẽ theo số liệu từng câu", () => {
  const FIG = NEW.filter((q) => q.figure);

  it("ít nhất 150 câu mới có hình; mỗi chương hình học có ít nhất 14 câu có hình", () => {
    expect(FIG.length).toBeGreaterThanOrEqual(150);
    for (const id of ["g6-c4", "g7-c4", "g7-c5", "g8-c4", "g8-c5", "g9-c4", "g9-c5"]) {
      expect(FIG.filter((q) => q.chapterId === id).length, id).toBeGreaterThanOrEqual(14);
    }
    expect(FIG.filter((q) => q.chapterId === "g6-c5" && q.figure!.k === "bars").length).toBeGreaterThanOrEqual(12);
  });

  it("hình hình học đúng tỉ lệ: độ dài ghi số cùng một tỉ lệ, góc ghi số và góc vuông đo đúng, điểm nằm trên đường tròn", () => {
    for (const q of FIG.filter((x) => x.figure!.k === "geo")) expect(checkGeoFigure(q.figure as GeoFigure), q.id).toEqual([]);
  });

  it("bộ đo hình bắt được hình sai", () => {
    const wrong: GeoFigure = { k: "geo", pts: { A: [0, 0], B: [4, 0], C: [0, 3] }, segs: [["A", "B", "4 cm"], ["A", "C", "5 cm"]], angles: [["B", "A", "C", "60°"]], rights: [["A", "B", "C"]] };
    const errs = checkGeoFigure(wrong);
    expect(errs.some((e) => e.includes("tỉ lệ"))).toBe(true);
    expect(errs.some((e) => e.includes("60°"))).toBe(true);
    expect(errs.some((e) => e.includes("vuông"))).toBe(true);
    expect(angleDeg([1, 0], [0, 0], [0, 1])).toBeCloseTo(90, 9);
    expect(dist([0, 0], [3, 4])).toBe(5);
    expect(labelNumber("2,5 cm")).toBe(2.5);
    expect(labelNumber("x")).toBeNull();
  });

  it("mọi số ghi trên hình đều có trong đề, hình không ghi đáp số", () => {
    for (const q of FIG) {
      const f = q.figure!;
      const inPrompt = numbersIn(q.prompt);
      if (f.k === "bars") {
        expect(q.prompt, q.id).toMatch(/biểu đồ/i);
        expect(f.values.length, q.id).toBe(f.labels.length);
        continue;
      }
      for (const v of figureNumbers(f)) expect(has(inPrompt, v), `${q.id}: số ${v} trên hình`).toBe(true);
      const ans = answerValue(q);
      if (ans !== null && f.k !== "axis" && !has(inPrompt, ans)) expect(has(figureNumbers(f), ans), q.id).toBe(false);
    }
  });

  it("đồ thị: điểm nằm trong khung và nằm đúng trên đường vẽ", () => {
    for (const q of FIG.filter((x) => x.figure!.k === "graph")) {
      const f = q.figure!;
      if (f.k !== "graph") continue;
      expect(f.x[0], q.id).toBeLessThan(f.x[1]);
      expect(f.y[0], q.id).toBeLessThan(f.y[1]);
      for (const p of f.pts ?? []) {
        expect(p.x >= f.x[0] && p.x <= f.x[1] && p.y >= f.y[0] && p.y <= f.y[1], `${q.id} ${p.label}`).toBe(true);
        expect(f.fns.some((fn) => Math.abs(fnValue(fn, p.x) - p.y) < 1e-9), `${q.id} ${p.label} không nằm trên đường nào`).toBe(true);
      }
    }
  });

  it("đồ thị có lưới số không cho đọc ra đáp số từ tọa độ hay khoảng cách của các điểm vẽ", () => {
    for (const q of FIG.filter((x) => x.figure!.k === "graph")) {
      const f = q.figure!;
      if (f.k !== "graph" || f.sketch) continue;
      const ans = answerValue(q);
      if (ans === null || has(numbersIn(q.prompt), ans)) continue;
      const pts = f.pts ?? [];
      const readable = pts.flatMap((p) => [p.x, p.y, ...pts.flatMap((r) => [p.x - r.x, p.y - r.y])]);
      // đọc tung độ tại một hoành độ có trong đề, hoặc tọa độ giao điểm của hai đường vẽ trên lưới
      for (const x of numbersIn(q.prompt)) for (const fn of f.fns) if (x >= f.x[0] && x <= f.x[1]) readable.push(fnValue(fn, x));
      for (let i = 0; i < f.fns.length; i++)
        for (let j = i + 1; j < f.fns.length; j++) {
          const [g, h] = [f.fns[i], f.fns[j]];
          const qa = (g.q ?? 0) - (h.q ?? 0);
          const qb = (g.a ?? 0) - (h.a ?? 0);
          const qc = (g.b ?? 0) - (h.b ?? 0);
          const roots = qa === 0 ? (qb === 0 ? [] : [-qc / qb]) : qb * qb - 4 * qa * qc < 0 ? [] : [1, -1].map((sg) => (-qb + sg * Math.sqrt(qb * qb - 4 * qa * qc)) / (2 * qa));
          for (const x of roots) readable.push(x, fnValue(g, x));
        }
      expect(has(readable, ans), q.id).toBe(false);
    }
    // Ba câu bị lộ ở lượt chấm đầu nay chỉ vẽ phác, không lưới, không số trên trục.
    for (const id of ["q-g9c3-t104", "q-g9c3-t109", "q-g9c3-t113"]) {
      const f = NEW.find((q) => q.id === id)!.figure!;
      expect(f.k === "graph" && f.sketch, id).toBe(true);
    }
  });

  it("đồ thị phác không vẽ lưới và số trên trục", () => {
    const f = NEW.find((q) => q.id === "q-g9c3-t104")!.figure!;
    const html = renderToStaticMarkup(React.createElement(QuestionFigure, { figure: f }));
    expect(html).not.toContain(">8</text>");
    expect(html).not.toContain('stroke="#e2e8f0"');
  });

  it("độ dài cả đoạn có điểm ở giữa ghi trên đường kích thước; đoạn bị cắt ngang ghi kèm tên", () => {
    const fig = (id: string) => NEW.find((q) => q.id === id)!.figure as GeoFigure;
    expect(hasInteriorPoint(fig("q-g6c4-t112"), ["O", "B", "10 cm"])).toBe(true);
    expect(hasInteriorPoint(fig("q-g6c4-t112"), ["O", "A", "3 cm"])).toBe(false);
    const dim = renderToStaticMarkup(React.createElement(QuestionFigure, { figure: fig("q-g6c4-t112") }));
    expect(dim).toContain('stroke-width="1.2"');
    const crossed = renderToStaticMarkup(React.createElement(QuestionFigure, { figure: fig("q-g9c5-t114") }));
    expect(crossed).toContain("OM = 6 cm");
  });

  it("app vẽ được mọi hình: SVG có tên điểm, nhãn, không có số lỗi", () => {
    const out = process.env.VE_HINH ? path.resolve(process.env.VE_HINH) : null;
    if (out) fs.mkdirSync(out, { recursive: true });
    for (const q of FIG) {
      const html = renderToStaticMarkup(React.createElement(QuestionFigure, { figure: q.figure }));
      expect(html, q.id).toContain("<svg");
      expect(html, q.id).not.toMatch(/NaN|Infinity|undefined/);
      const f = q.figure!;
      if (f.k === "geo") {
        for (const name of Object.keys(f.pts)) if (!(f.hide ?? []).includes(name)) expect(html, `${q.id} ${name}`).toContain(`>${name.replace(/'/g, "&#x27;")}</text>`);
        for (const s of f.segs ?? []) if (s[2]) expect(html, `${q.id} ${s[2]}`).toContain(s[2]);
      }
      if (f.k === "bars") for (const l of f.labels) expect(html, q.id).toContain(l);
      if (out) fs.writeFileSync(path.join(out, `${q.id}.svg`), html.replace(/^<div[^>]*>/, "").replace(/<\/div>$/, "").replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" style="background:#fff" '));
    }
  });
});
