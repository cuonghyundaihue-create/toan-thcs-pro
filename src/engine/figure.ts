import type { FigPoint, GeoFigure, QuestionFigure } from "../types";

/** Công cụ đo và bố trí hình vẽ theo số liệu câu hỏi (từ v1.0.14). Dùng chung cho app và test. */

export const dist = (p: FigPoint, q: FigPoint) => Math.hypot(p[0] - q[0], p[1] - q[1]);

/** Số đo góc POQ (độ), từ 0 đến 180. */
export function angleDeg(p: FigPoint, o: FigPoint, q: FigPoint): number {
  const a = Math.atan2(p[1] - o[1], p[0] - o[0]);
  const b = Math.atan2(q[1] - o[1], q[0] - o[0]);
  let d = Math.abs(a - b) * (180 / Math.PI);
  if (d > 180) d = 360 - d;
  return d;
}

/** Số đứng đầu một nhãn: "6 cm" → 6, "2,5 cm" → 2.5, "60°" → 60, "x" → null. */
export function labelNumber(label: string | undefined): number | null {
  if (!label) return null;
  const m = label.replace(/(\d),(\d)/g, "$1.$2").match(/^\s*(-?\d+(?:\.\d+)?)/);
  return m ? Number(m[1]) : null;
}

/** Mọi số ghi trên hình (nhãn đoạn, nhãn góc, giá trị cột, điểm trên trục số). */
export function figureNumbers(fig: QuestionFigure): number[] {
  const out: number[] = [];
  const push = (v: number | null) => {
    if (v !== null && Number.isFinite(v)) out.push(v);
  };
  if (fig.k === "geo") {
    for (const s of fig.segs ?? []) push(labelNumber(s[2]));
    for (const a of fig.angles ?? []) push(labelNumber(a[3]));
  } else if (fig.k === "bars") {
    fig.values.forEach(push);
  } else if (fig.k === "axis") {
    for (const p of fig.pts) if (/\d/.test(p.label)) push(labelNumber(p.label.replace(/^[A-Za-z]\s*\(?/, "")));
  } else if (fig.k === "graph") {
    for (const f of fig.fns) if (f.label) for (const m of f.label.match(/\d+(?:,\d+)?/g) ?? []) push(Number(m.replace(",", ".")));
  }
  return out;
}

export interface GeoLayout {
  width: number;
  height: number;
  map: (p: FigPoint) => [number, number];
  unit: number; // số điểm ảnh cho 1 đơn vị của đề
  center: [number, number];
}

/** Đặt hình vừa khung, giữ đúng tỉ lệ, trục y hướng lên. */
export function layoutGeo(fig: GeoFigure, maxW = 340, maxH = 230, pad = 34): GeoLayout {
  const xs: number[] = [];
  const ys: number[] = [];
  for (const p of Object.values(fig.pts)) {
    xs.push(p[0]);
    ys.push(p[1]);
  }
  for (const c of fig.circles ?? []) {
    const o = fig.pts[c.c];
    if (!o) continue;
    xs.push(o[0] - c.r, o[0] + c.r);
    ys.push(o[1] - c.r, o[1] + c.r);
  }
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);
  const spanX = Math.max(maxX - minX, 1e-6);
  const spanY = Math.max(maxY - minY, 1e-6);
  const unit = Math.min((maxW - 2 * pad) / spanX, (maxH - 2 * pad) / spanY);
  const width = Math.round(spanX * unit + 2 * pad);
  const height = Math.round(spanY * unit + 2 * pad);
  const map = (p: FigPoint): [number, number] => [pad + (p[0] - minX) * unit, height - pad - (p[1] - minY) * unit];
  const pts = Object.values(fig.pts).map(map);
  const center: [number, number] = [pts.reduce((s, p) => s + p[0], 0) / pts.length, pts.reduce((s, p) => s + p[1], 0) / pts.length];
  return { width, height, map, unit, center };
}

/** Kiểm hình hình học: độ dài ghi số theo cùng một tỉ lệ, góc ghi số và góc vuông đo đúng, điểm nằm trên đường tròn. */
export function checkGeoFigure(fig: GeoFigure): string[] {
  const errors: string[] = [];
  const P = (name: string) => {
    const p = fig.pts[name];
    if (!p) errors.push(`thiếu điểm ${name}`);
    return p ?? ([0, 0] as FigPoint);
  };
  const refs = [...(fig.segs ?? []), ...(fig.dashed ?? []), ...(fig.rays ?? []), ...(fig.lines ?? []), ...(fig.ticks ?? [])];
  for (const r of refs) {
    P(r[0]);
    P(r[1]);
  }
  for (const pl of fig.polys ?? []) pl.forEach(P);
  if (!fig.noScale) {
    const ratios = (fig.segs ?? []).flatMap((s) => {
      const v = labelNumber(s[2]);
      return v && v > 0 ? [{ s, r: dist(P(s[0]), P(s[1])) / v }] : [];
    });
    if (ratios.length) {
      const r0 = ratios[0].r;
      for (const { s, r } of ratios) if (Math.abs(r / r0 - 1) > 0.02) errors.push(`đoạn ${s[0]}${s[1]} ghi ${s[2]} không đúng tỉ lệ`);
    }
    for (const a of fig.angles ?? []) {
      const v = labelNumber(a[3]);
      if (v === null) continue;
      const m = angleDeg(P(a[0]), P(a[1]), P(a[2]));
      if (Math.abs(m - v) > 1) errors.push(`góc ${a[0]}${a[1]}${a[2]} ghi ${a[3]} nhưng đo được ${m.toFixed(1)}°`);
    }
    for (const c of fig.circles ?? []) {
      for (const name of c.on ?? []) {
        const d = dist(P(name), P(c.c));
        if (Math.abs(d - c.r) > 0.01 * c.r) errors.push(`điểm ${name} không nằm trên đường tròn tâm ${c.c}`);
      }
    }
  }
  for (const t of fig.rights ?? []) {
    const m = angleDeg(P(t[0]), P(t[1]), P(t[2]));
    if (Math.abs(m - 90) > 1) errors.push(`góc ${t[0]}${t[1]}${t[2]} đánh dấu vuông nhưng đo được ${m.toFixed(1)}°`);
  }
  return errors;
}

/** Đoạn ghi số có điểm khác nằm bên trong (ví dụ AB chứa M): app ghi số trên đường kích thước để không đọc nhầm. */
export function hasInteriorPoint(fig: GeoFigure, s: string[]): boolean {
  const a = fig.pts[s[0]];
  const b = fig.pts[s[1]];
  if (!a || !b) return false;
  const ab: FigPoint = [b[0] - a[0], b[1] - a[1]];
  const L = Math.hypot(ab[0], ab[1]);
  if (L === 0) return false;
  return Object.entries(fig.pts).some(([name, p]) => {
    if (name === s[0] || name === s[1]) return false;
    const t = ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1]) / (L * L);
    const off = Math.abs((p[0] - a[0]) * ab[1] - (p[1] - a[1]) * ab[0]) / L;
    return t > 0.02 && t < 0.98 && off < 0.01 * L;
  });
}

/** Giá trị y của một hàm trên đồ thị: y = q·x² + a·x + b. */
export const fnValue = (f: { q?: number; a?: number; b?: number }, x: number) => (f.q ?? 0) * x * x + (f.a ?? 0) * x + (f.b ?? 0);
