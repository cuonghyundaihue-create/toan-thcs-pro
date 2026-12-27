import React, { useRef, useState } from "react";
import { ArrowRight, CheckCircle2, Compass, Lightbulb, RotateCcw, Target } from "lucide-react";
import { Grade, UserProfile } from "../types";
import { MathText } from "../components/MathText";
import {
  Pt, angleAt, circleInfo, fmt, intersectLines, intersectParabolaLine,
  linearExpr, pythagoras, rectangleInfo, triangleInfo
} from "../engine/mathLab";

export type LabId = "rectangle" | "triangle" | "pythagoras" | "linear" | "parabola" | "circle";

export const LAB_TOPICS: { id: LabId; grade: Grade; chapterId: string; title: string; short: string; description: string }[] = [
  { id: "rectangle", grade: 6, chapterId: "g6-c4", title: "Hình chữ nhật & hình vuông", short: "Hình chữ nhật", description: "Kéo đỉnh B để thay đổi chiều dài, chiều rộng và quan sát chu vi, diện tích." },
  { id: "triangle", grade: 7, chapterId: "g7-c5", title: "Tam giác & trọng tâm", short: "Tam giác", description: "Kéo ba đỉnh A, B, C. Tổng ba góc trong luôn bằng 180°." },
  { id: "linear", grade: 8, chapterId: "g8-c3", title: "Đồ thị hàm số bậc nhất", short: "Hàm số bậc nhất", description: "Thay đổi hệ số a, b và so sánh với một đường thẳng thứ hai." },
  { id: "pythagoras", grade: 8, chapterId: "g8-c5", title: "Tam giác vuông & định lý Pythagore", short: "Pythagore", description: "Kéo đỉnh B hoặc C để kiểm chứng quan hệ giữa các cạnh và diện tích ba hình vuông." },
  { id: "parabola", grade: 9, chapterId: "g9-c3", title: "Parabol y = ax²", short: "Parabol", description: "Thay đổi hệ số a và tìm giao điểm của parabol với một đường thẳng." },
  { id: "circle", grade: 9, chapterId: "g9-c5", title: "Đường tròn, góc & tiếp tuyến", short: "Đường tròn", description: "Kéo điểm B trên đường tròn để so sánh góc ở tâm và góc nội tiếp." }
];

export function labForChapter(chapterId?: string): LabId | undefined {
  if (!chapterId) return undefined;
  if (chapterId === "g9-c1") return "linear";
  if (chapterId === "g9-c4") return "pythagoras";
  return LAB_TOPICS.find((t) => t.chapterId === chapterId)?.id;
}

const W = 640;
const H = 440;
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const near = (a: number, b: number, eps = 0.001) => Math.abs(a - b) <= eps;
const rad = (d: number) => (d * Math.PI) / 180;

function lx(n: number, digits = 2): string {
  return fmt(n, digits).replace(",", "{,}");
}
function par(n: number): string {
  return n < 0 ? "(" + lx(n) + ")" : lx(n);
}
function approx(n: number, digits = 2): string {
  const f = 10 ** digits;
  return near(Math.round(n * f) / f, n, 1e-9) ? "=" : "\\approx";
}
function eq(n: number, digits = 2): string {
  return approx(n, digits) + " " + lx(n, digits);
}

function useSvgPoint() {
  const ref = useRef<SVGSVGElement>(null);
  const point = (e: React.PointerEvent): Pt | null => {
    const svg = ref.current;
    const m = svg?.getScreenCTM();
    if (!svg || !m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  };
  return { ref, point };
}

function Handle({ p, label, color = "#4f46e5", onDrag, toPoint, onKey, offset }: {
  p: Pt;
  label: string;
  color?: string;
  onDrag: (p: Pt) => void;
  toPoint: (e: React.PointerEvent) => Pt | null;
  onKey: (dx: number, dy: number) => void;
  offset: Pt;
}) {
  return (
    <g>
      <circle
        cx={p.x}
        cy={p.y}
        r={11}
        fill={color}
        stroke="white"
        strokeWidth={3}
        role="button"
        tabIndex={0}
        aria-label={"Kéo điểm " + label}
        data-handle={label}
        style={{ cursor: "grab", touchAction: "none", outline: "none" }}
        className="lab-handle"
        onPointerDown={(e) => {
          e.preventDefault();
          e.currentTarget.setPointerCapture(e.pointerId);
          e.currentTarget.focus();
        }}
        onPointerMove={(e) => {
          if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
          const q = toPoint(e);
          if (q) onDrag(q);
        }}
        onPointerUp={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
        }}
        onPointerCancel={(e) => {
          if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
        }}
        onKeyDown={(e) => {
          const map: Record<string, [number, number]> = {
            ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]
          };
          const d = map[e.key];
          if (d) {
            e.preventDefault();
            onKey(d[0], d[1]);
          }
        }}
      />
      <text x={p.x + offset.x} y={p.y + offset.y} textAnchor="middle" dominantBaseline="middle"
        fontSize={17} fontWeight={800} fill="#0f172a" stroke="white" strokeWidth={4} paintOrder="stroke" pointerEvents="none">
        {label}
      </text>
    </g>
  );
}

function Slider({ label, value, min, max, step = 1, onChange, unit = "" }: {
  label: string; value: number; min: number; max: number; step?: number;
  onChange: (v: number) => void; unit?: string;
}) {
  const id = React.useId();
  return (
    <div>
      <div className="flex items-center justify-between gap-2 text-sm mb-1">
        <label htmlFor={id} className="font-semibold text-slate-700">{label}</label>
        <output htmlFor={id} className="font-extrabold text-indigo-700 tabular-nums">{fmt(value)}{unit}</output>
      </div>
      <input id={id} type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-indigo-600 cursor-pointer" />
    </div>
  );
}

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer select-none">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="w-4 h-4 accent-indigo-600" />
      {label}
    </label>
  );
}

interface Challenge { text: string; hint: string; done: boolean }
interface View {
  svg: React.ReactNode;
  controls: React.ReactNode;
  stats: { label: string; value: string }[];
  formulas: string[];
  notes: string[];
  challenges: Challenge[];
}

type Render = (v: View) => React.ReactElement;

function Svg({ svgRef, children, label }: { svgRef?: React.RefObject<SVGSVGElement>; children: React.ReactNode; label: string }) {
  return (
    <svg ref={svgRef} viewBox={"0 0 " + W + " " + H} className="w-full h-auto block select-none" aria-label={label} data-testid="lab-svg">
      <defs>
        <pattern id="lab-grid" width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e8edf5" strokeWidth="1" />
        </pattern>
        <clipPath id="lab-clip"><rect x="0" y="0" width={W} height={H} /></clipPath>
      </defs>
      <rect width={W} height={H} fill="#fbfdff" />
      <rect width={W} height={H} fill="url(#lab-grid)" />
      <g clipPath="url(#lab-clip)">{children}</g>
    </svg>
  );
}

function Label({ x, y, children, color = "#1e293b", size = 14 }: { x: number; y: number; children: React.ReactNode; color?: string; size?: number }) {
  return (
    <text x={x} y={y} textAnchor="middle" dominantBaseline="middle" fontSize={size} fontWeight={700}
      fill={color} stroke="white" strokeWidth={4} paintOrder="stroke" pointerEvents="none">
      {children}
    </text>
  );
}

function Preset({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick}
      className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-indigo-50 hover:border-indigo-300 text-xs font-bold text-slate-700 transition">
      {children}
    </button>
  );
}

function RectangleLab({ render }: { render: Render }) {
  const [len, setLen] = useState(8);
  const [wid, setWid] = useState(5);
  const { ref, point } = useSvgPoint();
  const u = 38, ox = 92, oy = 410;
  const A = { x: ox, y: oy - wid * u };
  const B = { x: ox + len * u, y: oy - wid * u };
  const C = { x: ox + len * u, y: oy };
  const D = { x: ox, y: oy };
  // A trên trái, B trên phải, C dưới phải, D dưới trái.
  const info = rectangleInfo(len, wid);
  const cells: React.ReactNode[] = [];
  for (let i = 1; i < 12; i++) {
    if (i < len) cells.push(<line key={"v" + i} x1={ox + i * u} x2={ox + i * u} y1={A.y} y2={oy} stroke="#a5b4fc" />);
  }
  for (let j = 1; j < 10; j++) {
    if (j < wid) cells.push(<line key={"h" + j} x1={ox} x2={B.x} y1={oy - j * u} y2={oy - j * u} stroke="#a5b4fc" />);
  }
  return render({
    svg: (
      <Svg svgRef={ref} label="Hình chữ nhật ABCD tương tác">
        <rect x={A.x} y={A.y} width={len * u} height={wid * u} fill="#e0e7ff" stroke="#4f46e5" strokeWidth={3} />
        {cells}
        <rect x={A.x} y={A.y} width={len * u} height={wid * u} fill="none" stroke="#4f46e5" strokeWidth={3} />
        <Label x={A.x - 14} y={A.y - 14}>A</Label>
        <Label x={C.x + 14} y={C.y + 14}>C</Label>
        <Label x={D.x - 14} y={D.y + 14}>D</Label>
        <Label x={ox + (len * u) / 2} y={oy + 23} color="#4338ca">{fmt(len)} cm</Label>
        <Label x={ox - 34} y={oy - (wid * u) / 2} color="#4338ca">{fmt(wid)} cm</Label>
        <Handle p={B} label="B" toPoint={point} offset={{ x: 17, y: -17 }}
          onDrag={(p) => { setLen(clamp(Math.round((p.x - ox) / u), 1, 12)); setWid(clamp(Math.round((oy - p.y) / u), 1, 10)); }}
          onKey={(dx, dy) => { setLen((v) => clamp(v + dx, 1, 12)); setWid((v) => clamp(v - dy, 1, 10)); }} />
      </Svg>
    ),
    controls: <>
      <Slider label="Chiều dài AB" value={len} min={1} max={12} onChange={setLen} unit=" cm" />
      <Slider label="Chiều rộng AD" value={wid} min={1} max={10} onChange={setWid} unit=" cm" />
      <div className="flex flex-wrap gap-2">
        <Preset onClick={() => { setLen(6); setWid(6); }}>Tạo hình vuông</Preset>
        <Preset onClick={() => { setLen(8); setWid(5); }}>Khôi phục</Preset>
      </div>
    </>,
    stats: [
      { label: "Chu vi", value: fmt(info.perimeter) + " cm" },
      { label: "Diện tích", value: fmt(info.area) + " cm²" },
      { label: "Loại hình", value: info.isSquare ? "Hình vuông" : "Hình chữ nhật" }
    ],
    formulas: [
      "P = 2 \\times (" + lx(len) + " + " + lx(wid) + ") = " + lx(info.perimeter) + "\\text{ cm}",
      "S = " + lx(len) + " \\times " + lx(wid) + " = " + lx(info.area) + "\\text{ cm}^2"
    ],
    notes: [
      "Mỗi ô nhỏ là một hình vuông có cạnh 1 cm, nên diện tích của mỗi ô là 1 cm².",
      "Mọi hình vuông đều là hình chữ nhật có bốn cạnh bằng nhau."
    ],
    challenges: [
      { text: "Tạo một hình có diện tích 24 cm².", hint: "Tìm hai số nguyên có tích bằng 24. Ví dụ, nếu chiều rộng là 3 cm thì chiều dài là 8 cm.", done: info.area === 24 },
      { text: "Tạo một hình vuông có chu vi 16 cm.", hint: "Chia chu vi cho 4 để tìm độ dài một cạnh.", done: info.isSquare && info.perimeter === 16 },
      { text: "Tạo hình chữ nhật không phải hình vuông có chu vi 20 cm.", hint: "Tổng chiều dài và chiều rộng phải bằng 10 cm.", done: !info.isSquare && info.perimeter === 20 }
    ]
  });
}

const TRI_INIT = { A: { x: 300, y: 90 }, B: { x: 140, y: 350 }, C: { x: 500, y: 350 } };
type Tri = typeof TRI_INIT;

function TriangleLab({ render }: { render: Render }) {
  const [t, setT] = useState<Tri>(TRI_INIT);
  const [medians, setMedians] = useState(true);
  const { ref, point } = useSvgPoint();
  const { A, B, C } = t;
  const info = triangleInfo(A, B, C);
  const u = 50;
  const move = (k: keyof Tri, p: Pt) => {
    setT((old) => {
      const next = { ...old, [k]: { x: clamp(p.x, 35, W - 35), y: clamp(p.y, 35, H - 35) } };
      return triangleInfo(next.A, next.B, next.C).area < 2500 ? old : next;
    });
  };
  const mid = (p: Pt, q: Pt): Pt => ({ x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 });
  const ma = mid(B, C), mb = mid(C, A), mc = mid(A, B);
  const outward = (p: Pt, d: number): Pt => {
    const dx = p.x - info.centroid.x, dy = p.y - info.centroid.y;
    const l = Math.hypot(dx, dy) || 1;
    return { x: (dx / l) * d, y: (dy / l) * d };
  };
  const inward = (p: Pt, d: number): Pt => {
    const o = outward(p, d);
    return { x: p.x - o.x, y: p.y - o.y };
  };
  const edge = (p: Pt, q: Pt, value: number, key: string) => {
    const m = mid(p, q);
    // Đặt nhãn ra ngoài cạnh, theo pháp tuyến.
    let nx = -(q.y - p.y), ny = q.x - p.x;
    const l = Math.hypot(nx, ny) || 1;
    nx /= l; ny /= l;
    if ((m.x - info.centroid.x) * nx + (m.y - info.centroid.y) * ny < 0) { nx = -nx; ny = -ny; }
    const text = fmt(value / u) + " cm";
    const halfW = text.length * 4;
    const dist = Math.abs(nx) * halfW + Math.abs(ny) * 9 + 9;
    return <Label key={key} x={m.x + nx * dist} y={m.y + ny * dist} color="#4338ca">{text}</Label>;
  };
  const angles = [
    { p: A, v: info.angleA }, { p: B, v: info.angleB }, { p: C, v: info.angleC }
  ];
  const right = [info.angleA, info.angleB, info.angleC].some((a) => near(a, 90, 0.01));
  const obtuse = [info.angleA, info.angleB, info.angleC].some((a) => a > 90.01);
  const isos = near(info.ab, info.bc, 0.01) || near(info.bc, info.ca, 0.01) || near(info.ca, info.ab, 0.01);
  return render({
    svg: (
      <Svg svgRef={ref} label="Tam giác ABC tương tác">
        <polygon points={[A, B, C].map((p) => p.x + "," + p.y).join(" ")} fill="#e0e7ff" fillOpacity={0.8} stroke="#4f46e5" strokeWidth={3} strokeLinejoin="round" />
        {medians && <>
          {[[A, ma], [B, mb], [C, mc]].map(([p, q], i) => (
            <g key={i}>
              <line x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke="#f59e0b" strokeWidth={2} strokeDasharray="6 5" />
              <circle cx={q.x} cy={q.y} r={3.5} fill="#d97706" />
            </g>
          ))}
          <circle cx={info.centroid.x} cy={info.centroid.y} r={5} fill="#d97706" />
          <Label x={info.centroid.x + 13} y={info.centroid.y - 12} color="#b45309">G</Label>
        </>}
        {edge(A, B, info.ab, "ab")}
        {edge(B, C, info.bc, "bc")}
        {edge(C, A, info.ca, "ca")}
        {angles.map(({ p, v }, i) => {
          const q = inward(p, 43);
          return <Label key={i} x={q.x} y={q.y} color="#0f766e" size={13}>{fmt(v, 1)}°</Label>;
        })}
        {(["A", "B", "C"] as const).map((k) => (
          <Handle key={k} p={t[k]} label={k} toPoint={point} offset={outward(t[k], 23)}
            onDrag={(p) => move(k, p)}
            onKey={(dx, dy) => move(k, { x: t[k].x + dx * 5, y: t[k].y + dy * 5 })} />
        ))}
      </Svg>
    ),
    controls: <>
      <p className="text-sm text-slate-600 leading-relaxed">Kéo các đỉnh bằng chuột. Bạn cũng có thể chọn một đỉnh rồi dùng phím mũi tên để di chuyển.</p>
      <Toggle checked={medians} onChange={setMedians} label="Hiện ba đường trung tuyến và trọng tâm G" />
      <div className="flex flex-wrap gap-2">
        <Preset onClick={() => setT({ A: { x: 320, y: 350 - 150 * Math.sqrt(3) }, B: { x: 170, y: 350 }, C: { x: 470, y: 350 } })}>Tam giác đều</Preset>
        <Preset onClick={() => setT({ A: { x: 160, y: 110 }, B: { x: 160, y: 350 }, C: { x: 480, y: 350 } })}>Tam giác vuông</Preset>
        <Preset onClick={() => setT({ A: { x: 320, y: 100 }, B: { x: 150, y: 350 }, C: { x: 490, y: 350 } })}>Tam giác cân</Preset>
        <Preset onClick={() => setT(TRI_INIT)}>Khôi phục</Preset>
      </div>
    </>,
    stats: [
      { label: "Loại tam giác", value: info.classification },
      { label: "Chu vi", value: fmt(info.perimeter / u) + " cm" },
      { label: "Diện tích", value: fmt(info.area / (u * u)) + " cm²" }
    ],
    formulas: [
      "\\widehat{A} + \\widehat{B} + \\widehat{C} = 180^\\circ",
      "\\widehat{A} " + eq(info.angleA, 1) + "^\\circ,\\quad \\widehat{B} " + eq(info.angleB, 1) + "^\\circ,\\quad \\widehat{C} " + eq(info.angleC, 1) + "^\\circ",
      ...(medians ? ["AG = \\frac{2}{3} AM \\quad (M \\text{ là trung điểm của } BC)"] : [])
    ],
    notes: [
      "Tổng độ dài hai cạnh bất kỳ luôn lớn hơn cạnh còn lại.",
      "Ba đường trung tuyến cắt nhau tại trọng tâm G. Trọng tâm cách mỗi đỉnh một khoảng bằng 2/3 độ dài đường trung tuyến đi qua đỉnh đó.",
      "Số đo hiển thị có thể đã được làm tròn; tổng chính xác của ba góc luôn là 180°."
    ],
    challenges: [
      { text: "Tạo một tam giác tù.", hint: "Kéo một đỉnh sao cho một góc lớn hơn 90°.", done: obtuse },
      { text: "Tạo một tam giác vuông cân.", hint: "Kéo các đỉnh để một góc bằng 90° và hai cạnh kề góc đó bằng nhau.", done: right && isos },
      { text: "Tạo một tam giác đều.", hint: "Tam giác đều có ba cạnh bằng nhau và ba góc đều bằng 60°.", done: info.classification === "Tam giác đều" }
    ]
  });
}

function PythagorasLab({ render }: { render: Render }) {
  const [ab, setAb] = useState(3);
  const [ac, setAc] = useState(4);
  const [squares, setSquares] = useState(true);
  const { ref, point } = useSvgPoint();
  const p = pythagoras(ab, ac);

  // A ở gốc; B sang trái, C xuống dưới. Hình vuông dựng ra phía ngoài.
  const rawA = { x: 0, y: 0 };
  const rawB = { x: -ab, y: 0 };
  const rawC = { x: 0, y: ac };
  const sqAB = [rawA, rawB, { x: -ab, y: -ab }, { x: 0, y: -ab }];
  const sqAC = [rawA, rawC, { x: ac, y: ac }, { x: ac, y: 0 }];
  // BC = (ab, ac); pháp tuyến ra ngoài là (-ac, ab).
  const n = { x: -ac, y: ab };
  const sqBC = [rawB, rawC, { x: rawC.x + n.x, y: rawC.y + n.y }, { x: rawB.x + n.x, y: rawB.y + n.y }];
  const all = squares ? [...sqAB, ...sqAC, ...sqBC] : [rawA, rawB, rawC];
  const minX = Math.min(...all.map((q) => q.x)), maxX = Math.max(...all.map((q) => q.x));
  const minY = Math.min(...all.map((q) => q.y)), maxY = Math.max(...all.map((q) => q.y));
  // Giữ tỉ lệ cố định theo kích thước lớn nhất có thể để khi kéo hình không nhảy tỉ lệ.
  const scale = Math.min(
    (W - 90) / Math.max(1, maxX - minX),
    (H - 70) / Math.max(1, maxY - minY),
    90
  );
  const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
  const tr = (q: Pt): Pt => ({ x: W / 2 + (q.x - cx) * scale, y: H / 2 + (q.y - cy) * scale });
  const A = tr(rawA), B = tr(rawB), C = tr(rawC);
  const poly = (qs: Pt[]) => qs.map(tr).map((q) => q.x + "," + q.y).join(" ");
  const center = (qs: Pt[]) => tr({ x: qs.reduce((s, q) => s + q.x, 0) / qs.length, y: qs.reduce((s, q) => s + q.y, 0) / qs.length });

  // Khi kéo, dùng tọa độ tương đối so với điểm bắt đầu để tránh ảnh hưởng của việc dịch hình.
  const dragStart = useRef<{ p: Pt; ab: number; ac: number; scale: number } | null>(null);
  const startDrag = (e: React.PointerEvent) => {
    const q = point(e);
    if (q) dragStart.current = { p: q, ab, ac, scale };
  };
  const snap = (v: number) => clamp(Math.round(v * 2) / 2, 1, 6);

  const h = {
    x: B.x + (C.x - B.x) * (p.bh / p.bc),
    y: B.y + (C.y - B.y) * (p.bh / p.bc)
  };
  const bc2 = ab * ab + ac * ac;
  return render({
    svg: (
      <div onPointerDownCapture={startDrag}>
        <Svg svgRef={ref} label="Tam giác vuông và định lý Pythagore">
          {squares && <>
            <polygon points={poly(sqAB)} fill="#c7d2fe" fillOpacity={0.75} stroke="#4f46e5" strokeWidth={2} />
            <polygon points={poly(sqAC)} fill="#a7f3d0" fillOpacity={0.75} stroke="#059669" strokeWidth={2} />
            <polygon points={poly(sqBC)} fill="#fde68a" fillOpacity={0.7} stroke="#d97706" strokeWidth={2} />
            <Label {...center(sqAB)} color="#3730a3">{fmt(ab * ab)} cm²</Label>
            <Label {...center(sqAC)} color="#047857">{fmt(ac * ac)} cm²</Label>
            <Label {...center(sqBC)} color="#92400e">{fmt(bc2)} cm²</Label>
          </>}
          <polygon points={[A, B, C].map((q) => q.x + "," + q.y).join(" ")} fill="white" stroke="#334155" strokeWidth={2.5} />
          <path d={"M " + (A.x - 12) + " " + A.y + " L " + (A.x - 12) + " " + (A.y + 12) + " L " + A.x + " " + (A.y + 12)} fill="none" stroke="#334155" strokeWidth={1.5} />
          <line x1={A.x} y1={A.y} x2={h.x} y2={h.y} stroke="#e11d48" strokeWidth={2} strokeDasharray="5 4" />
          <circle cx={h.x} cy={h.y} r={3.5} fill="#e11d48" />
          <Label x={h.x - 18 * ac / p.bc} y={h.y + 18 * ab / p.bc} color="#be123c" size={13}>H</Label>
          <Label x={A.x + 14} y={A.y - 13}>A</Label>
          <Label x={(A.x + B.x) / 2} y={A.y - 13} color="#3730a3" size={12}>{fmt(ab)}</Label>
          <Label x={A.x + 16} y={(A.y + C.y) / 2} color="#047857" size={12}>{fmt(ac)}</Label>
          <Handle p={B} label="B" toPoint={point} offset={{ x: -16, y: -14 }}
            onDrag={(q) => { if (dragStart.current) setAb(snap(dragStart.current.ab - (q.x - dragStart.current.p.x) / dragStart.current.scale)); }}
            onKey={(dx) => setAb((v) => snap(v - dx * 0.5))} />
          <Handle p={C} label="C" color="#059669" toPoint={point} offset={{ x: 16, y: 14 }}
            onDrag={(q) => { if (dragStart.current) setAc(snap(dragStart.current.ac + (q.y - dragStart.current.p.y) / dragStart.current.scale)); }}
            onKey={(_, dy) => setAc((v) => snap(v + dy * 0.5))} />
        </Svg>
      </div>
    ),
    controls: <>
      <Slider label="Cạnh góc vuông AB" value={ab} min={1} max={6} step={0.5} onChange={setAb} unit=" cm" />
      <Slider label="Cạnh góc vuông AC" value={ac} min={1} max={6} step={0.5} onChange={setAc} unit=" cm" />
      <Toggle checked={squares} onChange={setSquares} label="Hiện hình vuông dựng trên ba cạnh" />
      <div className="flex flex-wrap gap-2">
        <Preset onClick={() => { setAb(3); setAc(4); }}>Bộ 3 – 4 – 5</Preset>
        <Preset onClick={() => { setAb(4); setAc(4); }}>Vuông cân</Preset>
        <Preset onClick={() => { setAb(2.5); setAc(6); }}>Bộ 2,5 – 6 – 6,5</Preset>
      </div>
      <p className="text-xs text-slate-500 leading-relaxed">Kéo B theo phương ngang hoặc C theo phương dọc. H là chân đường cao kẻ từ A xuống BC.</p>
    </>,
    stats: [
      { label: "Cạnh huyền BC", value: fmt(p.bc) + " cm" },
      { label: "Đường cao AH", value: fmt(p.ah) + " cm" },
      { label: "Diện tích tam giác", value: fmt((ab * ac) / 2) + " cm²" }
    ],
    formulas: [
      "BC^2 = AB^2 + AC^2 = " + lx(ab * ab) + " + " + lx(ac * ac) + " = " + lx(bc2),
      "BC = \\sqrt{" + lx(bc2) + "} " + eq(p.bc),
      "AH = \\frac{AB \\cdot AC}{BC} " + eq(p.ah),
      "\\sin B = \\frac{AC}{BC} " + eq(p.sinB, 3) + ",\\quad \\cos B = \\frac{AB}{BC} " + eq(p.cosB, 3),
      "\\tan B = \\frac{AC}{AB} " + eq(p.tanB, 3)
    ],
    notes: [
      "Trong tam giác vuông, bình phương cạnh huyền bằng tổng bình phương hai cạnh góc vuông.",
      "Diện tích hình vuông dựng trên cạnh huyền bằng tổng diện tích hai hình vuông dựng trên hai cạnh góc vuông.",
      "Các tỉ số lượng giác sin, cos, tan được học ở lớp 9. Góc B " + (approx(p.angleB, 1) === "=" ? "=" : "≈") + " " + fmt(p.angleB, 1) + "°, góc C " + (approx(p.angleC, 1) === "=" ? "=" : "≈") + " " + fmt(p.angleC, 1) + "°."
    ],
    challenges: [
      { text: "Tạo tam giác vuông cân.", hint: "Cho hai cạnh góc vuông bằng nhau.", done: near(ab, ac) },
      { text: "Tạo tam giác có cạnh huyền bằng 6,5 cm.", hint: "Thử AB = 2,5 cm và AC = 6 cm, hoặc đổi chỗ hai giá trị.", done: near(bc2, 42.25) },
      { text: "Tạo tam giác có diện tích 9 cm² nhưng không cân.", hint: "Diện tích bằng AB × AC / 2, nên tích AB × AC phải bằng 18.", done: near(ab * ac / 2, 9) && !near(ab, ac) }
    ]
  });
}

const OX = 320, OY = 220, UNIT = 32;
const gx = (x: number) => OX + x * UNIT;
const gy = (y: number) => OY - y * UNIT;

function Axes() {
  const xs = Array.from({ length: 21 }, (_, i) => i - 10);
  const ys = Array.from({ length: 15 }, (_, i) => i - 7);
  return <g>
    <rect width={W} height={H} fill="#fbfdff" />
    {xs.map((x) => <line key={"x" + x} x1={gx(x)} x2={gx(x)} y1={0} y2={H} stroke="#e8edf5" />)}
    {ys.map((y) => <line key={"y" + y} x1={0} x2={W} y1={gy(y)} y2={gy(y)} stroke="#e8edf5" />)}
    <line x1={0} x2={W} y1={OY} y2={OY} stroke="#475569" strokeWidth={1.5} />
    <line x1={OX} x2={OX} y1={0} y2={H} stroke="#475569" strokeWidth={1.5} />
    <path d={"M " + (W - 10) + " " + (OY - 5) + " L " + W + " " + OY + " L " + (W - 10) + " " + (OY + 5)} fill="#475569" />
    <path d={"M " + (OX - 5) + " 10 L " + OX + " 0 L " + (OX + 5) + " 10"} fill="#475569" />
    {xs.filter((x) => x !== 0 && Math.abs(x) < 10).map((x) => (
      <text key={x} x={gx(x)} y={OY + 16} textAnchor="middle" fontSize={11} fill="#64748b">{x}</text>
    ))}
    {ys.filter((y) => y !== 0 && Math.abs(y) < 7).map((y) => (
      <text key={y} x={OX - 8} y={gy(y) + 4} textAnchor="end" fontSize={11} fill="#64748b">{y}</text>
    ))}
    <Label x={W - 14} y={OY - 15}>x</Label>
    <Label x={OX + 15} y={13}>y</Label>
    <Label x={OX - 11} y={OY + 14} size={12}>O</Label>
  </g>;
}

function curve(f: (x: number) => number): string {
  const pts: string[] = [];
  for (let i = 0; i <= 400; i++) {
    const x = -10 + (20 * i) / 400;
    pts.push((i === 0 ? "M " : "L ") + gx(x).toFixed(2) + " " + gy(f(x)).toFixed(2));
  }
  return pts.join(" ");
}

function coord(x: number, y: number): string {
  return "(" + fmt(x) + "; " + fmt(y) + ")";
}
function visible(x: number, y: number) {
  return x >= -10 && x <= 10 && y >= -6.8 && y <= 6.8;
}

function LinearLab({ render }: { render: Render }) {
  const [a, setA] = useState(1);
  const [b, setB] = useState(1);
  const [second, setSecond] = useState(true);
  const [a2, setA2] = useState(-1);
  const [b2, setB2] = useState(3);
  const [trace, setTrace] = useState(-2);
  const { ref, point } = useSvgPoint();
  const inter = intersectLines(a, b, a2, b2);
  const yTrace = a * trace + b;
  const plain = (m: number, n: number) => "y = " + linearExpr(m, n).replaceAll("{,}", ",");

  let relation = "";
  if (second) {
    if (inter.kind === "one") relation = "Hai đường thẳng cắt nhau tại " + coord(inter.x, inter.y) + "." + (visible(inter.x, inter.y) ? "" : " Giao điểm nằm ngoài vùng đang hiển thị.");
    else if (inter.kind === "parallel") relation = "Hai đường thẳng song song: cùng hệ số góc và khác tung độ gốc, không có điểm chung.";
    else relation = "Hai đường thẳng trùng nhau: mọi điểm của đường này đều thuộc đường kia.";
  }

  return render({
    svg: (
      <Svg svgRef={ref} label="Đồ thị hàm số bậc nhất tương tác">
        <Axes />
        <path d={curve((x) => a * x + b)} fill="none" stroke="#4f46e5" strokeWidth={3} />
        {second && <path d={curve((x) => a2 * x + b2)} fill="none" stroke="#f59e0b" strokeWidth={3} />}
        <line x1={gx(trace)} x2={gx(trace)} y1={OY} y2={gy(yTrace)} stroke="#0d9488" strokeDasharray="4 4" />
        <line x1={OX} x2={gx(trace)} y1={gy(yTrace)} y2={gy(yTrace)} stroke="#0d9488" strokeDasharray="4 4" />
        {second && inter.kind === "one" && visible(inter.x, inter.y) && <>
          <circle cx={gx(inter.x)} cy={gy(inter.y)} r={7} fill="#e11d48" stroke="white" strokeWidth={2} />
          <Label x={clamp(gx(inter.x) + 48, 60, W - 60)} y={clamp(gy(inter.y) + 22, 18, H - 18)} color="#be123c">{coord(inter.x, inter.y)}</Label>
        </>}
        {visible(trace, yTrace) && (
          <Handle p={{ x: gx(trace), y: gy(yTrace) }} label="M" color="#0d9488" toPoint={point}
            offset={{ x: -18, y: -18 }}
            onDrag={(q) => setTrace(clamp(Math.round(((q.x - OX) / UNIT) * 2) / 2, -5, 5))}
            onKey={(dx) => setTrace((v) => clamp(v + dx * 0.5, -5, 5))} />
        )}
        <Handle p={{ x: gx(0), y: gy(b) }} label="P" toPoint={point} offset={{ x: -18, y: -17 }}
          onDrag={(q) => setB(clamp(Math.round(((OY - q.y) / UNIT) * 2) / 2, -5, 5))}
          onKey={(_, dy) => setB((v) => clamp(v - dy * 0.5, -5, 5))} />
      </Svg>
    ),
    controls: <>
      <div className="rounded-xl bg-indigo-50 p-3 text-indigo-800 font-bold text-center"><MathText text={"$$y = " + linearExpr(a, b) + "$$"} /></div>
      <Slider label="Hệ số góc a" value={a} min={-3} max={3} step={0.5} onChange={setA} />
      <Slider label="Hệ số b" value={b} min={-5} max={5} step={0.5} onChange={setB} />
      <Slider label="Hoành độ điểm M" value={trace} min={-5} max={5} step={0.5} onChange={setTrace} />
      <Toggle checked={second} onChange={setSecond} label="Hiện đường thẳng thứ hai (màu cam)" />
      {second && <>
        <div className="rounded-xl bg-amber-50 p-2 text-amber-800 font-bold text-center"><MathText text={"$y = " + linearExpr(a2, b2) + "$"} /></div>
        <Slider label="Hệ số góc đường thứ hai" value={a2} min={-3} max={3} step={0.5} onChange={setA2} />
        <Slider label="Hệ số tự do đường thứ hai" value={b2} min={-5} max={5} step={0.5} onChange={setB2} />
      </>}
      <div className="flex flex-wrap gap-2">
        <Preset onClick={() => { setA(1); setB(1); setA2(-1); setB2(3); setSecond(true); setTrace(-2); }}>Khôi phục</Preset>
      </div>
    </>,
    stats: [
      { label: "Đường thẳng thứ nhất", value: plain(a, b) },
      { label: "Cắt trục tung", value: coord(0, b) },
      { label: "Điểm M", value: coord(trace, yTrace) }
    ],
    formulas: [
      "y = " + linearExpr(a, b),
      "x = " + lx(trace) + " \\Rightarrow y = " + lx(yTrace),
    ].concat(a !== 0 ? ["y = 0 \\Rightarrow x " + eq(-b / a === 0 ? 0 : -b / a)] : []),
    notes: [
      a > 0 ? "Vì a > 0 nên hàm số đồng biến trên ℝ: khi x tăng thì y tăng." :
        a < 0 ? "Vì a < 0 nên hàm số nghịch biến trên ℝ: khi x tăng thì y giảm." :
        "Khi a = 0, đây là hàm hằng, không phải hàm số bậc nhất. Đồ thị là đường thẳng nằm ngang.",
      ...(relation ? [relation] : []),
      "Kéo điểm P theo phương dọc để đổi b; kéo điểm M để di chuyển trên đồ thị."
    ],
    challenges: [
      { text: "Tạo hàm số bậc nhất nghịch biến đi qua điểm (0; 2).", hint: "Chọn a < 0 và b = 2.", done: a < 0 && near(b, 2) },
      { text: "Tạo hai đường thẳng song song (không trùng nhau).", hint: "Bật đường thẳng thứ hai, chọn hai hệ số góc bằng nhau và hai hệ số tự do khác nhau.", done: second && inter.kind === "parallel" },
      { text: "Tạo hai đường thẳng cắt nhau tại điểm (2; 3).", hint: "Thay x = 2 vào cả hai hàm số, cả hai phải cho y = 3.", done: second && inter.kind === "one" && near(inter.x, 2) && near(inter.y, 3) }
    ]
  });
}

function ParabolaLab({ render }: { render: Render }) {
  const [a, setA] = useState(0.5);
  const [showLine, setShowLine] = useState(true);
  const [m, setM] = useState(0);
  const [n, setN] = useState(2);
  const [trace, setTrace] = useState(1);
  const { ref, point } = useSvgPoint();
  const inter = intersectParabolaLine(a, m, n);
  const f = (x: number) => a * x * x;
  const coeff = a === 1 ? "" : a === -1 ? "-" : lx(a);
  const quad = coeff + "x^2";
  // Phương trình hoành độ giao điểm: a x² - m x - n = 0.
  let equationText = quad;
  if (m !== 0) equationText += (m > 0 ? " - " : " + ") + (Math.abs(m) === 1 ? "" : lx(Math.abs(m))) + "x";
  if (n !== 0) equationText += (n > 0 ? " - " : " + ") + lx(Math.abs(n));

  return render({
    svg: (
      <Svg svgRef={ref} label="Đồ thị parabol tương tác">
        <Axes />
        <path d={curve(f)} fill="none" stroke="#4f46e5" strokeWidth={3} />
        {showLine && <path d={curve((x) => m * x + n)} fill="none" stroke="#f59e0b" strokeWidth={3} />}
        {showLine && inter.points.map((p, i) => visible(p.x, p.y) && (
          <g key={i}>
            <circle cx={gx(p.x)} cy={gy(p.y)} r={7} fill="#e11d48" stroke="white" strokeWidth={2} />
            <Label x={clamp(gx(p.x) + (p.x < 0 ? -48 : 48), 60, W - 60)} y={clamp(gy(p.y) + (a > 0 ? -20 : 22), 18, H - 18)} color="#be123c">
              {coord(p.x, p.y)}
            </Label>
          </g>
        ))}
        {visible(trace, f(trace)) && <>
          <circle cx={gx(-trace)} cy={gy(f(-trace))} r={4.5} fill="#818cf8" />
          <line x1={gx(-trace)} x2={gx(trace)} y1={gy(f(trace))} y2={gy(f(trace))} stroke="#818cf8" strokeDasharray="4 4" />
          <Handle p={{ x: gx(trace), y: gy(f(trace)) }} label="M" color="#0d9488" toPoint={point}
            offset={{ x: trace < 0 ? -18 : 18, y: a > 0 ? -18 : 18 }}
            onDrag={(q) => setTrace(clamp(Math.round(((q.x - OX) / UNIT) * 2) / 2, -4, 4))}
            onKey={(dx) => setTrace((v) => clamp(v + dx * 0.5, -4, 4))} />
        </>}
      </Svg>
    ),
    controls: <>
      <div className="rounded-xl bg-indigo-50 p-3 text-indigo-800 font-bold text-center"><MathText text={"$$y = " + quad + "$$"} /></div>
      <Slider label="Hệ số a (khác 0)" value={a} min={-2} max={2} step={0.25}
        onChange={(v) => setA(v === 0 ? (a > 0 ? -0.25 : 0.25) : v)} />
      <div className="flex flex-wrap gap-2">
        <Preset onClick={() => setA(-a)}>Đổi dấu a</Preset>
        <Preset onClick={() => { setA(0.5); setShowLine(true); setM(0); setN(2); setTrace(1); }}>Khôi phục</Preset>
      </div>
      <Slider label="Hoành độ điểm M" value={trace} min={-4} max={4} step={0.5} onChange={setTrace} />
      <Toggle checked={showLine} onChange={setShowLine} label="Hiện đường thẳng y = mx + n" />
      {showLine && <>
        <div className="rounded-xl bg-amber-50 p-2 text-amber-800 font-bold text-center"><MathText text={"$y = " + linearExpr(m, n) + "$"} /></div>
        <Slider label="Hệ số m" value={m} min={-3} max={3} step={0.5} onChange={setM} />
        <Slider label="Hệ số n" value={n} min={-5} max={5} step={0.5} onChange={setN} />
      </>}
    </>,
    stats: [
      { label: "Đỉnh và trục đối xứng", value: "O(0; 0), trục Oy" },
      { label: "Hướng mở", value: a > 0 ? "Bề lõm hướng lên" : "Bề lõm hướng xuống" },
      { label: "Số giao điểm", value: showLine ? String(inter.points.length) : "Chưa bật đường thẳng" }
    ],
    formulas: [
      "M" + "(" + lx(trace) + ";\\ " + lx(f(trace)) + "),\\quad y = " + par(a) + " \\cdot " + par(trace) + "^2 = " + lx(f(trace)),
      ...(showLine ? [
        equationText + " = 0",
        "\\Delta = m^2 + 4an = " + lx(inter.delta)
      ] : [])
    ],
    notes: [
      a > 0 ? "Vì a > 0, parabol nằm phía trên trục hoành, trừ đỉnh O. Hàm số nghịch biến khi x ≤ 0 và đồng biến khi x ≥ 0." :
        "Vì a < 0, parabol nằm phía dưới trục hoành, trừ đỉnh O. Hàm số đồng biến khi x ≤ 0 và nghịch biến khi x ≥ 0.",
      "Hai điểm có hoành độ đối nhau có cùng tung độ, nên đối xứng với nhau qua trục Oy.",
      ...(showLine ? [
        inter.points.length === 0 ? "Phương trình vô nghiệm: đường thẳng và parabol không có điểm chung." :
          "Giao điểm: " + inter.points.map((p) => coord(p.x, p.y)).join(" và ") + "." +
          (inter.points.some((p) => !visible(p.x, p.y)) ? " Có giao điểm nằm ngoài vùng đang hiển thị." : "")
      ] : [])
    ],
    challenges: [
      { text: "Tạo parabol có bề lõm hướng xuống và đi qua điểm (2; −4).", hint: "Thay x = 2 vào y = ax²: 4a = −4.", done: a < 0 && near(f(2), -4) },
      { text: "Tạo đường thẳng chỉ có đúng một điểm chung với parabol.", hint: "Điều chỉnh để Δ = 0. Ví dụ, đường thẳng y = 0 chỉ chạm parabol tại O.", done: showLine && inter.points.length === 1 },
      { text: "Tạo đường thẳng không cắt parabol.", hint: "Điều chỉnh để Δ < 0.", done: showLine && inter.points.length === 0 }
    ]
  });
}

function CircleLab({ render }: { render: Render }) {
  const [radius, setRadius] = useState(4);
  const [theta, setTheta] = useState(100);
  const [mode, setMode] = useState<"inscribed" | "tangent">("inscribed");
  const [dist, setDist] = useState(6);
  const { ref, point } = useSvgPoint();
  const O = { x: 280, y: 220 };
  const R = radius * 30;
  const at = (deg: number, r = R): Pt => ({ x: O.x + r * Math.cos(rad(deg)), y: O.y - r * Math.sin(rad(deg)) });
  const A = at(180), B = at(180 - theta);
  // Cung AB không chứa C: đi từ 180° giảm xuống 180°−theta.
  // Đặt C ở giữa phần cung còn lại.
  const remaining = 360 - theta;
  const cAngle = 180 - theta - remaining / 2;
  const C = at(cAngle);
  const info = circleInfo(radius, theta, dist);
  const P = { x: O.x + dist * 30, y: O.y };
  const alpha = dist > radius ? Math.acos(radius / dist) : 0;
  const T1 = { x: O.x + R * Math.cos(alpha), y: O.y - R * Math.sin(alpha) };
  const T2 = { x: O.x + R * Math.cos(alpha), y: O.y + R * Math.sin(alpha) };

  const setFromPoint = (q: Pt) => {
    let deg = (Math.atan2(O.y - q.y, q.x - O.x) * 180) / Math.PI;
    let value = 180 - deg;
    while (value < 0) value += 360;
    while (value >= 360) value -= 360;
    value = Math.round(value / 5) * 5;
    setTheta(clamp(value, 20, 340));
  };

  const tangentMode = mode === "tangent";
  return render({
    svg: (
      <Svg svgRef={ref} label="Đường tròn tương tác">
        <circle cx={O.x} cy={O.y} r={R} fill="#eef2ff" stroke="#4f46e5" strokeWidth={2.5} />
        {!tangentMode ? <>
          <path d={"M " + A.x + " " + A.y + " A " + R + " " + R + " 0 " + (theta > 180 ? 1 : 0) + " 1 " + B.x + " " + B.y}
            fill="none" stroke="#f59e0b" strokeWidth={5} />
          <line x1={O.x} y1={O.y} x2={A.x} y2={A.y} stroke="#4f46e5" strokeWidth={2} />
          <line x1={O.x} y1={O.y} x2={B.x} y2={B.y} stroke="#4f46e5" strokeWidth={2} />
          <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} stroke="#94a3b8" strokeWidth={1.5} strokeDasharray="5 4" />
          <line x1={C.x} y1={C.y} x2={A.x} y2={A.y} stroke="#0d9488" strokeWidth={2.5} />
          <line x1={C.x} y1={C.y} x2={B.x} y2={B.y} stroke="#0d9488" strokeWidth={2.5} />
          <circle cx={A.x} cy={A.y} r={5} fill="#4f46e5" />
          <circle cx={C.x} cy={C.y} r={5} fill="#0d9488" />
          <Label x={A.x - 17} y={A.y}>A</Label>
          <Label x={C.x + 20 * Math.cos(rad(cAngle))} y={C.y - 20 * Math.sin(rad(cAngle))} color="#0f766e">C</Label>
          <Handle p={B} label="B" toPoint={point}
            offset={{ x: 23 * Math.cos(rad(180 - theta)), y: -23 * Math.sin(rad(180 - theta)) }}
            onDrag={setFromPoint}
            onKey={(dx, dy) => setTheta((v) => clamp(v + (dx || -dy) * 5, 20, 340))} />
        </> : <>
          <line x1={O.x} y1={O.y} x2={P.x} y2={P.y} stroke="#94a3b8" strokeWidth={1.5} strokeDasharray="5 4" />
          {dist > radius ? <>
            <line x1={P.x} y1={P.y} x2={T1.x} y2={T1.y} stroke="#e11d48" strokeWidth={2.5} />
            <line x1={P.x} y1={P.y} x2={T2.x} y2={T2.y} stroke="#e11d48" strokeWidth={2.5} />
            <line x1={O.x} y1={O.y} x2={T1.x} y2={T1.y} stroke="#0d9488" strokeWidth={2} />
            <line x1={O.x} y1={O.y} x2={T2.x} y2={T2.y} stroke="#0d9488" strokeWidth={2} />
            <circle cx={T1.x} cy={T1.y} r={5} fill="#0d9488" />
            <circle cx={T2.x} cy={T2.y} r={5} fill="#0d9488" />
            <Label x={T1.x - 8} y={T1.y - 18} color="#0f766e">T</Label>
            <Label x={T2.x - 8} y={T2.y + 18} color="#0f766e">K</Label>
          </> : <>
            <line x1={P.x} x2={P.x} y1={30} y2={H - 30} stroke="#e11d48" strokeWidth={2.5} />
            {dist === radius ? <>
              <circle cx={P.x} cy={P.y} r={5} fill="#0d9488" />
            </> : [1, -1].map((s) => {
              const yy = O.y + s * Math.sqrt(radius * radius - dist * dist) * 30;
              return <circle key={s} cx={P.x} cy={yy} r={5} fill="#0d9488" />;
            })}
          </>}
          <Handle p={P} label="M" color="#e11d48" toPoint={point} offset={{ x: 18, y: -18 }}
            onDrag={(q) => setDist(clamp(Math.round(((q.x - O.x) / 30) * 2) / 2, 0, 11))}
            onKey={(dx) => setDist((v) => clamp(v + dx * 0.5, 0, 11))} />
        </>}
        <circle cx={O.x} cy={O.y} r={4} fill="#0f172a" />
        <Label x={O.x - 13} y={O.y + 15}>O</Label>
      </Svg>
    ),
    controls: <>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" aria-pressed={!tangentMode} onClick={() => setMode("inscribed")}
          className={"px-3 py-2 rounded-xl text-xs font-bold border " + (!tangentMode ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-slate-700 border-slate-200")}>
          Góc và cung tròn
        </button>
        <button type="button" aria-pressed={tangentMode} onClick={() => setMode("tangent")}
          className={"px-3 py-2 rounded-xl text-xs font-bold border " + (tangentMode ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-slate-700 border-slate-200")}>
          Tiếp tuyến và cát tuyến
        </button>
      </div>
      <Slider label="Bán kính R" value={radius} min={2} max={6} step={0.5} onChange={setRadius} unit=" cm" />
      {!tangentMode ? (
        <Slider label="Số đo cung AB (màu cam)" value={theta} min={20} max={340} step={5} onChange={setTheta} unit="°" />
      ) : (
        <Slider label="Khoảng cách OM" value={dist} min={0} max={11} step={0.5} onChange={setDist} unit=" cm" />
      )}
      <div className="flex flex-wrap gap-2">
        {!tangentMode && <Preset onClick={() => setTheta(180)}>Cung nửa đường tròn</Preset>}
        {tangentMode && <Preset onClick={() => { setRadius(3); setDist(5); }}>Bán kính 3, OM = 5</Preset>}
        <Preset onClick={() => { setRadius(4); setTheta(100); setDist(6); }}>Khôi phục</Preset>
      </div>
    </>,
    stats: !tangentMode ? [
      { label: "Góc ở tâm chắn cung AB", value: fmt(theta) + "°" },
      { label: "Góc nội tiếp ACB", value: fmt(theta / 2) + "°" },
      { label: "Độ dài dây AB", value: fmt(info.chordLength) + " cm" }
    ] : [
      { label: "Khoảng cách OM", value: fmt(dist) + " cm" },
      { label: "Vị trí của M", value: dist > radius ? "Ngoài đường tròn" : dist === radius ? "Trên đường tròn" : "Trong đường tròn" },
      { label: "Độ dài tiếp tuyến", value: info.tangentLength === null ? "Không có" : fmt(info.tangentLength) + " cm" }
    ],
    formulas: [
      "C = 2\\pi R " + eq(info.circumference) + "\\text{ cm}",
      "S = \\pi R^2 " + eq(info.area) + "\\text{ cm}^2",
      ...(!tangentMode ? [
        "\\widehat{ACB} = \\frac{1}{2}\\,\\text{sđ}\\overset{\\frown}{AB} = " + lx(theta / 2) + "^\\circ",
        "l_{AB} = \\frac{\\pi R \\cdot " + lx(theta) + "}{180} " + eq(info.arcLength) + "\\text{ cm}"
      ] : dist > radius ? [
        "MT = MK = \\sqrt{OM^2 - R^2} = \\sqrt{" + lx(dist * dist) + " - " + lx(radius * radius) + "} " + eq(info.tangentLength ?? 0)
      ] : [])
    ],
    notes: !tangentMode ? [
      "Góc nội tiếp ACB và góc ở tâm cùng chắn cung AB màu cam. Số đo góc nội tiếp bằng nửa số đo cung bị chắn.",
      ...(theta > 180 ? ["Cung AB màu cam là cung lớn. Góc ở tâm chắn cung này là góc lớn hơn 180°."] : []),
      ...(theta === 180 ? ["AB là đường kính, nên góc nội tiếp ACB bằng 90°."] : []),
      "Dây AB luôn ứng với cung nhỏ hơn hoặc bằng 180°; hai cung ghép thành cả đường tròn có cùng một dây."
    ] : [
      dist > radius ? "Từ điểm M nằm ngoài đường tròn kẻ được hai tiếp tuyến MT và MK. Hai đoạn tiếp tuyến bằng nhau, và tiếp tuyến vuông góc với bán kính tại tiếp điểm." :
        dist === radius ? "Đường thẳng màu đỏ đi qua M và vuông góc với OM: đây là tiếp tuyến, chỉ có một điểm chung với đường tròn." :
        "Đường thẳng màu đỏ đi qua M và vuông góc với trục nằm ngang qua O. Khoảng cách từ O đến đường thẳng nhỏ hơn bán kính nên đường thẳng cắt đường tròn tại hai điểm."
    ],
    challenges: [
      { text: "Tạo góc nội tiếp ACB bằng 60°.", hint: "Ở mục Góc và cung tròn, chọn cung AB có số đo gấp đôi 60°.", done: !tangentMode && theta === 120 },
      { text: "Tạo góc nội tiếp ACB bằng 90°.", hint: "Chọn cung AB bằng 180°.", done: !tangentMode && theta === 180 },
      { text: "Tạo hai tiếp tuyến từ M, mỗi đoạn dài 4 cm.", hint: "Ở mục Đường thẳng và tiếp tuyến, cần OM² − R² = 16.", done: tangentMode && info.tangentLength !== null && near(info.tangentLength, 4) }
    ]
  });
}

interface LabPageProps {
  user: UserProfile;
  initialChapterId?: string;
  onPractice: (grade: Grade, chapterId: string) => void;
  onOpenLesson: (grade: Grade, chapterId: string) => void;
}

export const MathLabPage: React.FC<LabPageProps> = ({ user, initialChapterId, onPractice, onOpenLesson }) => {
  const [active, setActive] = useState<LabId>(() =>
    labForChapter(initialChapterId) || LAB_TOPICS.find((t) => t.grade === user.grade)?.id || "rectangle"
  );
  const [reset, setReset] = useState(0);
  const [showHints, setShowHints] = useState(false);
  const topic = LAB_TOPICS.find((t) => t.id === active)!;
  const [completed, setCompleted] = useState<Record<string, boolean>>({});

  const render: Render = (v) => (
    <>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 min-w-0 rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-lg font-extrabold text-slate-900">{topic.title}</h3>
              <p className="text-sm text-slate-500 mt-0.5">{topic.description}</p>
            </div>
            <button type="button" onClick={() => setReset((r) => r + 1)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-100 border border-slate-200">
              <RotateCcw className="w-3.5 h-3.5" /> Đặt lại
            </button>
          </div>
          {v.svg}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 border-t border-slate-100" data-testid="lab-stats">
            {v.stats.map((s) => (
              <div key={s.label} className="rounded-xl bg-slate-50 border border-slate-100 px-3 py-2.5">
                <div className="text-xs font-semibold text-slate-500">{s.label}</div>
                <div className="text-base font-extrabold text-slate-900 mt-0.5 break-words">{s.value}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="lg:col-span-4 min-w-0 rounded-2xl bg-white border border-slate-200 shadow-sm p-5 space-y-4">
          <h3 className="text-base font-extrabold text-slate-900">Điều chỉnh thông số</h3>
          {v.controls}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="min-w-0 rounded-2xl bg-white border border-slate-200 shadow-sm p-5 space-y-3">
          <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-500" /> Công thức và nhận xét
          </h3>
          <div className="rounded-xl bg-indigo-50/70 border border-indigo-100 p-3 space-y-1 text-slate-900">
            {v.formulas.map((f, i) => <MathText key={i} text={"$$" + f + "$$"} />)}
          </div>
          <ul className="space-y-2 text-sm text-slate-600 leading-relaxed list-disc pl-5">
            {v.notes.map((n, i) => <li key={i}>{n}</li>)}
          </ul>
        </div>
        <div className="min-w-0 rounded-2xl bg-white border border-slate-200 shadow-sm p-5 flex flex-col">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <Target className="w-5 h-5 text-indigo-600" /> Thử thách khám phá
            </h3>
            <button type="button" onClick={() => setShowHints((s) => !s)} className="text-xs font-bold text-indigo-600 hover:text-indigo-800">
              {showHints ? "Ẩn gợi ý" : "Hiện gợi ý"}
            </button>
          </div>
          <div className="space-y-3 flex-1">
            {v.challenges.map((c, i) => {
              const done = c.done || completed[active + "-" + i];
              return (
                <div key={i} className={"rounded-xl border p-3.5 " + (done ? "bg-emerald-50 border-emerald-200" : "bg-slate-50 border-slate-200")}>
                  <div className="flex items-start gap-2.5 text-sm font-semibold text-slate-800">
                    {done ? <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" /> :
                      <span className="w-5 h-5 rounded-full bg-white border border-slate-300 text-xs flex items-center justify-center shrink-0">{i + 1}</span>}
                    <span className="flex-1">{c.text}</span>
                    {done && <span className="text-xs font-bold text-emerald-700 shrink-0">Đã đạt</span>}
                  </div>
                  {showHints && <p className="text-xs text-slate-600 mt-2 pl-7">{c.hint}</p>}
                </div>
              );
            })}
          </div>
          <ChallengeTracker active={active} challenges={v.challenges} setCompleted={setCompleted} />
          <p className="text-xs text-slate-500 mt-3">Thử thách chỉ dùng để khám phá, không làm thay đổi điểm hoặc XP của em.</p>
          <div className="flex flex-wrap gap-2 mt-4">
            <button type="button" onClick={() => onOpenLesson(topic.grade, topic.chapterId)}
              className="px-4 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm font-bold text-slate-700">
              Xem bài học liên quan
            </button>
            <button type="button" onClick={() => onPractice(topic.grade, topic.chapterId)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold">
              Luyện tập chương này <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </>
  );

  const key = active + "-" + reset;
  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-700 text-white p-6 shadow-lg">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0"><Compass className="w-6 h-6" /></div>
          <div>
            <h2 className="text-2xl font-extrabold">Phòng thí nghiệm Toán</h2>
            <p className="text-sm text-indigo-100 mt-1">Kéo hình, thay đổi thông số và tự khám phá quy luật. Hoạt động được cả khi không có mạng.</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-2" role="tablist" aria-label="Chọn mô hình tương tác">
        {LAB_TOPICS.map((t) => (
          <button key={t.id} type="button" role="tab" aria-selected={active === t.id}
            onClick={() => { setActive(t.id); setShowHints(false); }}
            className={"text-left rounded-xl border px-3 py-2.5 transition " +
              (active === t.id ? "bg-indigo-600 border-indigo-600 text-white shadow-sm" : "bg-white border-slate-200 text-slate-700 hover:border-indigo-300")}>
            <div className={"text-[11px] font-bold " + (active === t.id ? "text-indigo-100" : "text-indigo-600")}>Lớp {t.grade}</div>
            <div className="text-sm font-extrabold mt-0.5">{t.short}</div>
          </button>
        ))}
      </div>

      {active === "rectangle" && <RectangleLab key={key} render={render} />}
      {active === "triangle" && <TriangleLab key={key} render={render} />}
      {active === "pythagoras" && <PythagorasLab key={key} render={render} />}
      {active === "linear" && <LinearLab key={key} render={render} />}
      {active === "parabola" && <ParabolaLab key={key} render={render} />}
      {active === "circle" && <CircleLab key={key} render={render} />}
      <p className="text-xs text-slate-500">Các số đo hiển thị được làm tròn khi cần. Em có thể chọn điểm kéo rồi dùng các phím mũi tên để điều chỉnh.</p>
    </div>
  );
};

function ChallengeTracker({ active, challenges, setCompleted }: {
  active: LabId;
  challenges: Challenge[];
  setCompleted: React.Dispatch<React.SetStateAction<Record<string, boolean>>>;
}) {
  const signature = challenges.map((c) => (c.done ? "1" : "0")).join("");
  React.useEffect(() => {
    const newly = challenges.map((c, i) => (c.done ? active + "-" + i : "")).filter(Boolean);
    if (!newly.length) return;
    setCompleted((old) => {
      if (newly.every((k) => old[k])) return old;
      const next = { ...old };
      newly.forEach((k) => { next[k] = true; });
      return next;
    });
    // Chỉ chạy lại khi trạng thái hoàn thành thay đổi.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, signature, setCompleted]);
  return null;
}
