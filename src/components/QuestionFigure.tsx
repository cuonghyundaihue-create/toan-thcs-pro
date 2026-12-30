import React from "react";
import type { AxisFigure, BarsFigure, FigPoint, GeoFigure, GraphFigure, QuestionFigure as Fig } from "../types";
import { fnValue, hasInteriorPoint, layoutGeo } from "../engine/figure";

/** Vẽ hình theo đúng số liệu của câu hỏi (từ v1.0.14). */

const INK = "#0f172a";
const LINE = "#4f46e5";
const SOFT = "#eef2ff";
const LABEL = "#b45309";

type XY = [number, number];
const sub = (a: XY, b: XY): XY => [a[0] - b[0], a[1] - b[1]];
const add = (a: XY, b: XY): XY => [a[0] + b[0], a[1] + b[1]];
const mul = (a: XY, k: number): XY => [a[0] * k, a[1] * k];
const len = (a: XY) => Math.hypot(a[0], a[1]) || 1;
const norm = (a: XY): XY => mul(a, 1 / len(a));

function GeoView({ fig }: { fig: GeoFigure }) {
  const dimSegs = (fig.segs ?? []).filter((s) => s[2] && hasInteriorPoint(fig, s));
  const L = layoutGeo(fig, 340, 230, dimSegs.length ? 52 : 34);
  const S = (name: string): XY => L.map(fig.pts[name] as FigPoint);
  const hide = new Set(fig.hide ?? []);
  const away = (mid: XY, dir: XY): XY => {
    // pháp tuyến của đoạn, hướng ra xa tâm hình
    let n: XY = norm([-dir[1], dir[0]]);
    if (upward) return mul(upward, -1);
    if ((mid[0] - L.center[0]) * n[0] + (mid[1] - L.center[1]) * n[1] < 0) n = mul(n, -1);
    return n;
  };
  // Các điểm thẳng hàng (đoạn thẳng, tia): ghi tên điểm phía trên, nhãn độ dài phía dưới, không đè lên đường.
  const screen = Object.keys(fig.pts).map(S);
  let line: XY | null = null;
  if (screen.length >= 2) {
    let best = 0;
    let ends: [XY, XY] = [screen[0], screen[1]];
    for (const a of screen) for (const b of screen) if (len(sub(a, b)) > best) { best = len(sub(a, b)); ends = [a, b]; }
    const dir = norm(sub(ends[1], ends[0]));
    const off = Math.max(...screen.map((p) => Math.abs((p[0] - ends[0][0]) * -dir[1] + (p[1] - ends[0][1]) * dir[0])));
    const circles = (fig.circles ?? []).length > 0;
    if (off < 4 && !circles) line = dir;
  }
  const upward: XY | null = line ? (line[0] >= 0 ? ([line[1], -line[0]] as XY) : ([-line[1], line[0]] as XY)) : null;
  const far = (from: XY, through: XY): XY => add(through, mul(norm(sub(through, from)), Math.max(L.width, L.height) * 0.35));
  // Nhãn độ dài: thử vài chỗ quanh đoạn, chọn chỗ xa các nét vẽ, tên điểm và nhãn đã đặt nhất.
  const strokes: [XY, XY][] = [...(fig.segs ?? []), ...(fig.dashed ?? [])].map((s) => [S(s[0]), S(s[1])] as [XY, XY]);
  const segDist = (p: XY, a: XY, b: XY) => {
    const ab = sub(b, a);
    const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * ab[0] + (p[1] - a[1]) * ab[1]) / (ab[0] * ab[0] + ab[1] * ab[1] || 1)));
    return len(sub(p, add(a, mul(ab, t))));
  };
  const placed: XY[] = Object.keys(fig.pts).map(S);
  // Mọi nét vẽ (kể cả tia, đường thẳng kéo dài, cạnh đa giác) để đặt chữ tránh đè lên.
  const allStrokes: [XY, XY][] = [
    ...strokes,
    ...(fig.polys ?? []).flatMap((pl) => pl.map((n, i) => [S(n), S(pl[(i + 1) % pl.length])] as [XY, XY])),
    ...(fig.rays ?? []).map((r) => [S(r[0]), far(S(r[0]), S(r[1]))] as [XY, XY]),
    ...(fig.lines ?? []).map((l) => [far(S(l[1]), S(l[0])), far(S(l[0]), S(l[1]))] as [XY, XY])
  ];
  const clearance = (c: XY) =>
    Math.min(
      40,
      ...allStrokes.map(([p, q]) => segDist(c, p, q)),
      ...(fig.circles ?? []).map((ci) => Math.abs(len(sub(c, S(ci.c))) - ci.r * L.unit))
    );
  // Tên điểm: thử 8 hướng quanh điểm, ưu tiên hướng ra xa tâm hình và xa nét vẽ.
  const nameSpot = (name: string, p: XY): XY => {
    if (upward) return add(p, mul(upward, 15));
    const out = sub(p, L.center);
    const outLen = Math.hypot(out[0], out[1]);
    let best: XY = add(p, [0, -13]);
    let score = -Infinity;
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      const d: XY = [Math.cos(a), Math.sin(a)];
      const c = add(p, mul(d, 13));
      const towardOut = outLen > 1 ? (d[0] * out[0] + d[1] * out[1]) / outLen : 0;
      const inside = c[0] >= 6 && c[0] <= L.width - 6 && c[1] >= 10 && c[1] <= L.height - 2;
      const sc = clearance(c) + towardOut * 4 - d[1] * 0.5 + (inside ? 0 : -30) - (placed.some((q) => len(sub(q, c)) < 24) ? 20 : 0);
      if (sc > score) { score = sc; best = c; }
    }
    void name;
    placed.push(best);
    return best;
  };
  // Đoạn có điểm khác nằm bên trong (ví dụ AB chứa M): ghi độ dài trên một đường kích thước song song,
  // có vạch hai đầu, để không bị đọc nhầm là độ dài của một đoạn con.
  const interiorOf = (s: string[]) => dimSegs.includes(s);
  const dims: { a: XY; b: XY; n: XY; off: number; text: string }[] = [];
  const named = new Set<string[]>();
  for (const s of fig.segs ?? []) {
    if (!s[2] || !interiorOf(s)) continue;
    const a = S(s[0]);
    const b = S(s[1]);
    const dir = norm(sub(b, a));
    const mid = mul(add(a, b), 0.5);
    let n: XY = upward ? mul(upward, -1) : ([-dir[1], dir[0]] as XY);
    if (!upward) {
      const score = (m: XY) => clearance(add(mid, mul(m, 22))) + ((len(sub(mid, L.center)) > 1 ? (m[0] * (mid[0] - L.center[0]) + m[1] * (mid[1] - L.center[1])) / len(sub(mid, L.center)) : 0) * 5);
      if (score(mul(n, -1)) > score(n)) n = mul(n, -1);
    }
    // các đường kích thước cùng nằm trên một đường thẳng, cùng phía thì xếp tầng
    const same = dims.filter((d) => Math.abs(d.n[0] - n[0]) < 1e-6 && Math.abs(d.n[1] - n[1]) < 1e-6 && Math.abs((d.a[0] - a[0]) * dir[1] - (d.a[1] - a[1]) * dir[0]) < 2).length;
    const off = 28 + same * 16;
    // đường kích thước cắt qua nét khác (đường chéo bên trong hình): ghi kèm tên đoạn thay vì kẻ kích thước
    if (clearance(add(mid, mul(n, off))) < 8 || clearance(add(a, mul(n, off))) < 3 || clearance(add(b, mul(n, off))) < 3) {
      named.add(s);
      continue;
    }
    dims.push({ a, b, n, off, text: s[2] });
    placed.push(add(mid, mul(n, off)));
  }
  // Đoạn bị một nét khác cắt ngang ở giữa: ghi "OM = 6 cm" để không đọc nhầm sang đoạn kia.
  const crosses = (a: XY, b: XY, c: XY, d: XY) => {
    const cr = (p: XY, q: XY, r: XY) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
    const d1 = cr(a, b, c);
    const d2 = cr(a, b, d);
    const d3 = cr(c, d, a);
    const d4 = cr(c, d, b);
    return d1 * d2 < -1 && d3 * d4 < -1;
  };
  for (const s of fig.segs ?? []) {
    if (!s[2] || dimSegs.includes(s)) continue;
    const a = S(s[0]);
    const b = S(s[1]);
    if (allStrokes.some(([c, d]) => crosses(a, b, c, d))) named.add(s);
  }
  const segLabels = (fig.segs ?? []).flatMap((s) => {
    if (!s[2] || (interiorOf(s) && !named.has(s))) return [];
    const text = named.has(s) ? `${s[0]}${s[1]} = ${s[2]}` : s[2];
    const a = S(s[0]);
    const b = S(s[1]);
    const dir = norm(sub(b, a));
    const w = text.length * 7;
    let best: XY = add(mul(add(a, b), 0.5), mul(away(mul(add(a, b), 0.5), sub(b, a)), 13));
    let score = -Infinity;
    for (const at of [0.5, 0.35, 0.65, 0.8, 0.2]) {
      for (const sign of upward ? [-1] : [1, -1]) {
        const n: XY = upward ? mul(upward, -1) : mul([-dir[1], dir[0]], sign);
        const off = 8 + Math.abs(n[0]) * (w / 2) + Math.abs(n[1]) * 6;
        const c = add(add(a, mul(sub(b, a), at)), mul(n, off));
        const clear = Math.min(clearance(c), ...placed.map((p) => Math.max(Math.abs(c[0] - p[0]) - w / 2, Math.abs(c[1] - p[1]) - 8)));
        const inside = c[0] - w / 2 >= 0 && c[0] + w / 2 <= L.width && c[1] >= 10 && c[1] <= L.height - 2;
        const mid = add(a, mul(sub(b, a), at));
        const out = sub(mid, L.center);
        const outward = len(out) > 1 ? (n[0] * out[0] + n[1] * out[1]) / Math.hypot(out[0], out[1]) : 0;
        const sc = clear + (inside ? 0 : -40) - Math.abs(at - 0.5) * 8 + outward * 5;
        if (sc > score) { score = sc; best = c; }
      }
    }
    placed.push(best);
    return [{ x: best[0], y: best[1], text }];
  });

  return (
    <svg viewBox={`0 0 ${L.width} ${L.height}`} className="w-full h-auto" style={{ maxWidth: L.width }} role="img" aria-label="Hình vẽ của câu hỏi">
      {(fig.polys ?? []).map((pl, i) => (
        <polygon key={`p${i}`} points={pl.map((n) => S(n).join(",")).join(" ")} fill={fig.shade ? "#a5b4fc" : SOFT} stroke={LINE} strokeWidth={2.2} strokeLinejoin="round" />
      ))}
      {(fig.circles ?? []).map((c, i) => {
        const o = S(c.c);
        return <circle key={`c${i}`} cx={o[0]} cy={o[1]} r={c.r * L.unit} fill="none" stroke={LINE} strokeWidth={2} />;
      })}
      {(fig.lines ?? []).map((l, i) => {
        const a = S(l[0]);
        const b = S(l[1]);
        const p = far(b, a);
        const q = far(a, b);
        return <line key={`l${i}`} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={INK} strokeWidth={1.8} />;
      })}
      {(fig.rays ?? []).map((r, i) => {
        const a = S(r[0]);
        const q = far(a, S(r[1]));
        return <line key={`r${i}`} x1={a[0]} y1={a[1]} x2={q[0]} y2={q[1]} stroke={INK} strokeWidth={1.8} />;
      })}
      {(fig.dashed ?? []).map((d, i) => {
        const a = S(d[0]);
        const b = S(d[1]);
        return <line key={`d${i}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke="#64748b" strokeWidth={1.6} strokeDasharray="5 4" />;
      })}
      {(fig.segs ?? []).map((s, i) => {
        const a = S(s[0]);
        const b = S(s[1]);
        return <line key={`s${i}`} x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={LINE} strokeWidth={2.2} strokeLinecap="round" />;
      })}
      {(fig.ticks ?? []).map((t, i) => {
        const a = S(t[0]);
        const b = S(t[1]);
        const mid = mul(add(a, b), 0.5);
        const dir = norm(sub(b, a));
        const n: XY = [-dir[1], dir[0]];
        const count = Number(t[2]) || 1;
        return (
          <g key={`t${i}`}>
            {Array.from({ length: count }, (_, k) => {
              const c = add(mid, mul(dir, (k - (count - 1) / 2) * 5));
              const p = add(c, mul(n, 6));
              const q = add(c, mul(n, -6));
              return <line key={k} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke={INK} strokeWidth={1.6} />;
            })}
          </g>
        );
      })}
      {(fig.rights ?? []).map((r, i) => {
        const o = S(r[1]);
        const u = norm(sub(S(r[0]), o));
        const v = norm(sub(S(r[2]), o));
        const p1 = add(o, mul(u, 11));
        const p2 = add(add(o, mul(u, 11)), mul(v, 11));
        const p3 = add(o, mul(v, 11));
        return <polyline key={`q${i}`} points={`${p1.join(",")} ${p2.join(",")} ${p3.join(",")}`} fill="none" stroke={INK} strokeWidth={1.5} />;
      })}
      {(fig.angles ?? []).map((a, i) => {
        const o = S(a[1]);
        const u = norm(sub(S(a[0]), o));
        const v = norm(sub(S(a[2]), o));
        const r = 20;
        const p = add(o, mul(u, r));
        const q = add(o, mul(v, r));
        const sweep = u[0] * v[1] - u[1] * v[0] > 0 ? 1 : 0;
        let bis = norm(add(u, v));
        if (Math.abs(u[0] + v[0]) + Math.abs(u[1] + v[1]) < 1e-6) bis = [-u[1], u[0]];
        const t = add(o, mul(bis, 36));
        return (
          <g key={`a${i}`}>
            <path d={`M ${p[0]} ${p[1]} A ${r} ${r} 0 0 ${sweep} ${q[0]} ${q[1]}`} fill="none" stroke={LABEL} strokeWidth={1.6} />
            {a[3] && (
              <text x={t[0]} y={t[1] + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill={LABEL}>
                {a[3]}
              </text>
            )}
          </g>
        );
      })}
      {dims.map((d, i) => {
        const p = add(d.a, mul(d.n, d.off));
        const q = add(d.b, mul(d.n, d.off));
        const t = mul(add(p, q), 0.5);
        return (
          <g key={`dm${i}`}>
            <line x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#64748b" strokeWidth={1.2} />
            {[p, q].map((e, k) => (
              <line key={k} x1={e[0] - d.n[0] * 5} y1={e[1] - d.n[1] * 5} x2={e[0] + d.n[0] * 5} y2={e[1] + d.n[1] * 5} stroke="#64748b" strokeWidth={1.2} />
            ))}
            <text x={t[0]} y={t[1] + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill={LINE} paintOrder="stroke" stroke="#fff" strokeWidth={4}>
              {d.text}
            </text>
          </g>
        );
      })}
      {segLabels.map((t, i) => (
        <text key={`sl${i}`} x={t.x} y={t.y + 4} textAnchor="middle" fontSize={12} fontWeight={700} fill={LINE} paintOrder="stroke" stroke="#fff" strokeWidth={3}>
          {t.text}
        </text>
      ))}
      {Object.keys(fig.pts).map((name) => {
        if (hide.has(name)) return null;
        const p = S(name);
        const t = nameSpot(name, p);
        return (
          <g key={`n${name}`}>
            <circle cx={p[0]} cy={p[1]} r={2.8} fill={INK} />
            <text x={t[0]} y={t[1] + 4} textAnchor="middle" fontSize={13} fontWeight={700} fill={INK}>
              {name}
            </text>
          </g>
        );
      })}
      {fig.noScale && (
        <text x={L.width - 4} y={L.height - 4} textAnchor="end" fontSize={10} fill="#64748b">
          Hình minh họa, không theo tỉ lệ
        </text>
      )}
    </svg>
  );
}

function GraphView({ fig }: { fig: GraphFigure }) {
  const W = 320;
  const H = 250;
  const pad = 26;
  const [x0, x1] = fig.x;
  const [y0, y1] = fig.y;
  const unit = Math.min((W - 2 * pad) / (x1 - x0), (H - 2 * pad) / (y1 - y0));
  const w = Math.round((x1 - x0) * unit + 2 * pad);
  const h = Math.round((y1 - y0) * unit + 2 * pad);
  const X = (x: number) => pad + (x - x0) * unit;
  const Y = (y: number) => h - pad - (y - y0) * unit;
  const step = x1 - x0 > 14 ? 2 : 1;
  const ticksX: number[] = [];
  const ticksY: number[] = [];
  if (!fig.sketch) {
    for (let v = Math.ceil(x0); v <= x1; v += 1) if (v % step === 0) ticksX.push(v);
    for (let v = Math.ceil(y0); v <= y1; v += 1) if (v % step === 0) ticksY.push(v);
  }
  const colors = [LINE, "#059669", "#dc2626"];
  const curves = fig.fns.map((f) => {
    const parts: string[] = [];
    let cur = "";
    const vis: [number, number][] = [];
    for (let k = 0; k <= 160; k++) {
      const x = x0 + ((x1 - x0) * k) / 160;
      const y = fnValue(f, x);
      if (y < y0 - 1e-9 || y > y1 + 1e-9) {
        if (cur) parts.push(cur);
        cur = "";
        continue;
      }
      cur += `${cur ? " L" : "M"} ${X(x).toFixed(1)} ${Y(y).toFixed(1)}`;
      vis.push([X(x), Y(y)]);
    }
    if (cur) parts.push(cur);
    return { d: parts.join(" "), vis };
  });
  // Tên đồ thị: thử nhiều chỗ dọc theo đường, chọn chỗ xa trục (số trên trục), xa các đường khác và tên đã đặt.
  const placedLabels: { x: number; y: number; w: number }[] = [];
  const curveLabels = fig.fns.flatMap((f, i) => {
    const vis = curves[i].vis;
    if (!f.label || vis.length < 2) return [];
    const tw = f.label.length * 6.6;
    let best = { x: vis[vis.length - 1][0], y: vis[vis.length - 1][1], sc: -Infinity };
    for (const at of [0.88, 0.75, 0.62, 0.5, 0.38, 0.25, 0.12]) {
      const k = Math.max(1, Math.min(vis.length - 1, Math.floor(vis.length * at)));
      const [px, py] = vis[k];
      const [qx, qy] = vis[k - 1];
      const l = Math.hypot(px - qx, py - qy) || 1;
      const n: [number, number] = [-(py - qy) / l, (px - qx) / l];
      for (const sgn of [1, -1]) {
        const off = 10 + Math.abs(n[0]) * (tw / 2) + Math.abs(n[1]) * 6;
        const cx = px + n[0] * sgn * off;
        const cy = py + n[1] * sgn * off;
        const half = tw / 2;
        // khoảng cách từ khung chữ tới trục tung, trục hoành (nơi ghi số)
        // vùng ghi số: bên trái trục tung, bên dưới trục hoành
        const dAxisY = Math.max(0, X(0) - 18 - (cx + half), cx - half - (X(0) + 2));
        const dAxisX = Math.max(0, Y(0) - 2 - (cy + 7), cy - 7 - (Y(0) + 16));
        let near = Math.min(28, fig.sketch ? 28 : Math.min(dAxisY + 6, dAxisX + 6));
        for (const other of curves) for (const [vx, vy] of other.vis) near = Math.min(near, Math.max(Math.abs(vx - cx) - half, Math.abs(vy - cy) - 7) + 6);
        for (const t of placedLabels) near = Math.min(near, Math.max(Math.abs(t.x - cx) - (t.w + tw) / 2, Math.abs(t.y - cy) - 14));
        const inside = cx - half >= 2 && cx + half <= w - 2 && cy >= 12 && cy <= h - 4;
        const sc = near + (inside ? 0 : -50);
        if (sc > best.sc) best = { x: cx, y: cy, sc };
      }
    }
    placedLabels.push({ x: best.x, y: best.y, w: tw });
    return [{ x: best.x, y: best.y + 4, text: f.label, i }];
  });
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-auto" style={{ maxWidth: w }} role="img" aria-label="Đồ thị của câu hỏi">
      {ticksX.map((v) => (
        <line key={`gx${v}`} x1={X(v)} y1={Y(y0)} x2={X(v)} y2={Y(y1)} stroke="#e2e8f0" strokeWidth={1} />
      ))}
      {ticksY.map((v) => (
        <line key={`gy${v}`} x1={X(x0)} y1={Y(v)} x2={X(x1)} y2={Y(v)} stroke="#e2e8f0" strokeWidth={1} />
      ))}
      <line x1={X(x0)} y1={Y(0)} x2={X(x1) + 8} y2={Y(0)} stroke="#475569" strokeWidth={1.6} />
      <line x1={X(0)} y1={Y(y0)} x2={X(0)} y2={Y(y1) - 8} stroke="#475569" strokeWidth={1.6} />
      <polygon points={`${X(x1) + 8},${Y(0)} ${X(x1)},${Y(0) - 4} ${X(x1)},${Y(0) + 4}`} fill="#475569" />
      <polygon points={`${X(0)},${Y(y1) - 8} ${X(0) - 4},${Y(y1)} ${X(0) + 4},${Y(y1)}`} fill="#475569" />
      <text x={X(x1) + 4} y={Y(0) - 8} fontSize={12} fontWeight={700} fill="#475569">x</text>
      <text x={X(0) + 8} y={Y(y1) - 2} fontSize={12} fontWeight={700} fill="#475569">y</text>
      <text x={X(0) - 4} y={Y(0) + 13} textAnchor="end" fontSize={10} fill="#475569">O</text>
      {ticksX.filter((v) => v !== 0).map((v) => (
        <text key={`tx${v}`} x={X(v)} y={Y(0) + 13} textAnchor="middle" fontSize={10} fill="#475569">{v}</text>
      ))}
      {ticksY.filter((v) => v !== 0).map((v) => (
        <text key={`ty${v}`} x={X(0) - 4} y={Y(v) + 3} textAnchor="end" fontSize={10} fill="#475569">{v}</text>
      ))}
      {curves.map((c, i) => (
        <path key={`f${i}`} d={c.d} fill="none" stroke={colors[i % 3]} strokeWidth={2.4} />
      ))}
      {curveLabels.map((t, i) => (
        <text key={`fl${i}`} x={t.x} y={t.y} textAnchor="middle" fontSize={12} fontWeight={700} fill={colors[t.i % 3]} paintOrder="stroke" stroke="#fff" strokeWidth={3}>
          {t.text}
        </text>
      ))}
      {(fig.pts ?? []).map((p, i) => (
        <g key={`p${i}`}>
          {p.guide && (
            <>
              <line x1={X(p.x)} y1={Y(p.y)} x2={X(p.x)} y2={Y(0)} stroke="#64748b" strokeDasharray="4 3" />
              <line x1={X(p.x)} y1={Y(p.y)} x2={X(0)} y2={Y(p.y)} stroke="#64748b" strokeDasharray="4 3" />
            </>
          )}
          <circle cx={X(p.x)} cy={Y(p.y)} r={3.2} fill={INK} />
          <text x={X(p.x) + 6} y={Y(p.y) - 6} fontSize={12} fontWeight={700} fill={INK}>{p.label}</text>
        </g>
      ))}
    </svg>
  );
}

function BarsView({ fig }: { fig: BarsFigure }) {
  const n = fig.values.length;
  const longest = Math.max(...fig.labels.map((l) => l.length), 1);
  const slot = Math.max(52, longest * 7 + 12);
  const W = Math.max(260, 50 + n * slot);
  const H = 240;
  const left = 40;
  const top = fig.title ? 46 : 28;
  const bottom = 40;
  const maxV = Math.max(...fig.values, 1);
  const pow = Math.pow(10, Math.floor(Math.log10(maxV)));
  const stepV = [1, 2, 5, 10].map((k) => k * pow).find((s) => maxV / s <= 5) ?? pow * 10;
  const top_ = Math.ceil(maxV / stepV) * stepV;
  const plotH = H - top - bottom;
  const Y = (v: number) => top + plotH - (v / top_) * plotH;
  const bw = Math.min(36, (W - left - 10) / n - 14);
  const gridVals: number[] = [];
  for (let v = 0; v <= top_ + 1e-9; v += stepV) gridVals.push(+v.toFixed(6));
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" style={{ maxWidth: W }} role="img" aria-label="Biểu đồ cột của câu hỏi">
      {fig.title && (
        <text x={W / 2} y={18} textAnchor="middle" fontSize={12} fontWeight={700} fill={INK}>{fig.title}</text>
      )}
      {gridVals.map((v) => (
        <g key={`g${v}`}>
          <line x1={left} y1={Y(v)} x2={W - 8} y2={Y(v)} stroke="#e2e8f0" />
          <text x={left - 5} y={Y(v) + 3} textAnchor="end" fontSize={10} fill="#475569">{String(v).replace(".", ",")}</text>
        </g>
      ))}
      <line x1={left} y1={top - 6} x2={left} y2={Y(0)} stroke="#475569" strokeWidth={1.4} />
      <line x1={left} y1={Y(0)} x2={W - 8} y2={Y(0)} stroke="#475569" strokeWidth={1.4} />
      {fig.unit && <text x={left - 30} y={top - 12} fontSize={10} fill="#475569">({fig.unit})</text>}
      {fig.values.map((v, i) => {
        const cx = left + ((W - left - 8) * (i + 0.5)) / n;
        return (
          <g key={`b${i}`}>
            <rect x={cx - bw / 2} y={Y(v)} width={bw} height={Y(0) - Y(v)} fill="#818cf8" stroke={LINE} />
            <text x={cx} y={Y(v) - 4} textAnchor="middle" fontSize={11} fontWeight={700} fill={INK}>{String(v).replace(".", ",")}</text>
            <text x={cx} y={Y(0) + 14} textAnchor="middle" fontSize={11} fill={INK}>{fig.labels[i]}</text>
          </g>
        );
      })}
    </svg>
  );
}

function AxisView({ fig }: { fig: AxisFigure }) {
  const step = fig.step ?? 1;
  const count = Math.round((fig.max - fig.min) / step);
  const W = 340;
  const H = 86;
  const pad = 22;
  const X = (v: number) => pad + ((v - fig.min) / (fig.max - fig.min)) * (W - 2 * pad - 10);
  const every = count > 14 ? 2 : 1;
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto" style={{ maxWidth: W }} role="img" aria-label="Trục số của câu hỏi">
      <line x1={pad - 10} y1={50} x2={W - 8} y2={50} stroke="#334155" strokeWidth={2} />
      <polygon points={`${W - 8},50 ${W - 17},45 ${W - 17},55`} fill="#334155" />
      {Array.from({ length: count + 1 }, (_, i) => {
        const v = +(fig.min + i * step).toFixed(6);
        return (
          <g key={i}>
            <line x1={X(v)} y1={44} x2={X(v)} y2={56} stroke={v === 0 ? LINE : "#475569"} strokeWidth={v === 0 ? 2.4 : 1.4} />
            {i % every === 0 && (
              <text x={X(v)} y={72} textAnchor="middle" fontSize={11} fill="#334155">{String(v).replace(".", ",")}</text>
            )}
          </g>
        );
      })}
      {fig.pts.map((p, i) => (
        <g key={`p${i}`}>
          <circle cx={X(p.v)} cy={50} r={4.5} fill="#e11d48" />
          <text x={X(p.v)} y={30} textAnchor="middle" fontSize={12} fontWeight={700} fill="#e11d48">{p.label}</text>
        </g>
      ))}
    </svg>
  );
}

export const QuestionFigure: React.FC<{ figure?: Fig; className?: string }> = ({ figure, className = "" }) => {
  if (!figure) return null;
  return (
    <div className={`rounded-xl border border-slate-200 bg-white p-3 flex items-center justify-center ${className}`}>
      {figure.k === "geo" && <GeoView fig={figure} />}
      {figure.k === "graph" && <GraphView fig={figure} />}
      {figure.k === "bars" && <BarsView fig={figure} />}
      {figure.k === "axis" && <AxisView fig={figure} />}
    </div>
  );
};
