/** Công cụ nhỏ dùng chung cho các tệp dạng bài sinh tự động. */
export interface MadeProblem {
  p: string; // đề bài
  a: number; // đáp số
  s: string[]; // các bước giải
  key: string | number; // kết quả trung gian quan trọng
  hint: string;
  w: [number, string][];
  unit?: string; // đơn vị viết trong công thức, ví dụ \text{ cm}
  show?: string; // cách viết đáp số nếu khác `$a unit$`
  diagramId?: string;
}

export const t = String.raw;
export const CM = t`\text{ cm}`;
export const M = t`\text{ m}`;
export const M2 = t`\text{ m}^2`;
export const DEG = t`^\circ`;

export function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
export const R = randInt;
export const pick = <T>(list: readonly T[]): T => list[R(0, list.length - 1)];

export function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}
export const lcm = (a: number, b: number) => Math.abs(a * b) / gcd(a, b);

/** Lấy ngẫu nhiên tới khi thỏa điều kiện. Mọi dạng đều có rất nhiều bộ số hợp lệ nên vòng lặp luôn dừng sớm. */
export function until<T>(make: () => T, ok: (v: T) => boolean): T {
  for (;;) {
    const v = make();
    if (ok(v)) return v;
  }
}
export const nonZero = (min: number, max: number) => until(() => R(min, max), (v) => v !== 0);
/** Hai số khác nhau trong khoảng. */
export const two = (min: number, max: number) => until(() => [R(min, max), R(min, max)] as const, ([a, b]) => a !== b);

/** Số hạng nối tiếp: 5 -> "+ 5", -5 -> "- 5". */
export const plus = (n: number) => (n < 0 ? `- ${-n}` : `+ ${n}`);
/** Hệ số đứng trước chữ: 1 -> "", -1 -> "-". */
export const co = (n: number) => (n === 1 ? "" : n === -1 ? "-" : String(n));
export const plusCo = (n: number) => (n < 0 ? `- ${co(-n)}` : `+ ${co(n)}`);
/** Số âm đặt trong ngoặc khi thay vào biểu thức. */
export const par = (n: number) => (n < 0 ? `(${n})` : String(n));
export const vn = (n: number) => String(n).replace(".", "{,}");

const TRIPLES = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [20, 21, 29]
] as const;
export function rightTriangle(): [number, number, number] {
  const [a, b, c] = pick(TRIPLES);
  const k = c <= 13 ? R(1, 4) : 1;
  return Math.random() < 0.5 ? [a * k, b * k, c * k] : [b * k, a * k, c * k];
}

export type Level = () => MadeProblem;
