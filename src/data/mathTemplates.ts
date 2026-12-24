/**
 * Dạng bài sinh tự động của môn Toán: mỗi chương có 4 dạng, đúng thứ tự
 * Nhận biết, Thông hiểu, Vận dụng, Vận dụng cao.
 *
 * `w` là các đáp số sai mà học sinh hay ra, kèm lý do sai. Chúng vừa làm phương án nhiễu
 * vừa dùng để chỉ đúng chỗ sai. Giá trị trùng đáp số hoặc không phải số nguyên được tự loại.
 * Mỗi dạng có một lời giải độc lập trong `tests/templates.test.ts`; thêm dạng mới thì thêm cả lời giải.
 */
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

const t = String.raw;
const CM = t`\text{ cm}`;
const M = t`\text{ m}`;
const M2 = t`\text{ m}^2`;
const DEG = t`^\circ`;

export function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}
const R = randInt;
const pick = <T>(list: readonly T[]): T => list[R(0, list.length - 1)];

function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}
const lcm = (a: number, b: number) => Math.abs(a * b) / gcd(a, b);

/** Lấy ngẫu nhiên tới khi thỏa điều kiện. Mọi dạng đều có rất nhiều bộ số hợp lệ nên vòng lặp luôn dừng sớm. */
function until<T>(make: () => T, ok: (v: T) => boolean): T {
  for (;;) {
    const v = make();
    if (ok(v)) return v;
  }
}
const nonZero = (min: number, max: number) => until(() => R(min, max), (v) => v !== 0);
/** Hai số khác nhau trong khoảng. */
const two = (min: number, max: number) => until(() => [R(min, max), R(min, max)] as const, ([a, b]) => a !== b);

/** Số hạng nối tiếp: 5 -> "+ 5", -5 -> "- 5". */
const plus = (n: number) => (n < 0 ? `- ${-n}` : `+ ${n}`);
/** Hệ số đứng trước chữ: 1 -> "", -1 -> "-". */
const co = (n: number) => (n === 1 ? "" : n === -1 ? "-" : String(n));
const plusCo = (n: number) => (n < 0 ? `- ${co(-n)}` : `+ ${co(n)}`);
/** Số âm đặt trong ngoặc khi thay vào biểu thức. */
const par = (n: number) => (n < 0 ? `(${n})` : String(n));
const vn = (n: number) => String(n).replace(".", "{,}");

const TRIPLES = [
  [3, 4, 5],
  [5, 12, 13],
  [8, 15, 17],
  [7, 24, 25],
  [20, 21, 29]
] as const;
function rightTriangle(): [number, number, number] {
  const [a, b, c] = pick(TRIPLES);
  const k = c <= 13 ? R(1, 4) : 1;
  return Math.random() < 0.5 ? [a * k, b * k, c * k] : [b * k, a * k, c * k];
}

type Level = () => MadeProblem;

export const MATH_TEMPLATES: Record<string, [Level, Level, Level, Level]> = {
  // ==================== LỚP 6 ====================
  "g6-c1": [
    () => {
      const [a, b, c] = [R(2, 5), R(2, 3), R(3, 9)];
      const pw = a ** b;
      return {
        p: t`Tính giá trị của biểu thức $A = ${a}^{${b}} + ${c} \cdot 2$.`,
        a: pw + c * 2,
        s: [t`Tính lũy thừa: $${a}^{${b}} = ${pw}$.`, t`Tính phép nhân: $${c} \cdot 2 = ${c * 2}$.`, t`Cộng hai kết quả: $${pw} + ${c * 2} = ${pw + c * 2}$.`],
        key: pw,
        hint: "Làm lũy thừa trước, rồi nhân, cuối cùng mới cộng.",
        w: [
          [a * b + c * 2, "Bạn đã lấy cơ số nhân với số mũ. Lũy thừa là nhân cơ số với chính nó nhiều lần."],
          [(pw + c) * 2, "Bạn đã cộng trước rồi mới nhân. Phải nhân trước, cộng sau."]
        ]
      };
    },
    () => {
      const [m, n] = two(2, 7);
      const k = R(3, 8);
      const [a, b] = [k * m, k * n];
      const g = gcd(a, b);
      return {
        p: t`Tìm ước chung lớn nhất $\text{ƯCLN}(${a}, ${b})$.`,
        a: g,
        s: [
          t`Ta có $${a} = ${g} \cdot ${a / g}$ và $${b} = ${g} \cdot ${b / g}$.`,
          t`Hai số $${a / g}$ và $${b / g}$ không còn ước chung nào lớn hơn $1$.`,
          t`Vậy $\text{ƯCLN}(${a}, ${b}) = ${g}$.`
        ],
        key: g,
        hint: "Phân tích hai số ra thừa số nguyên tố, lấy các thừa số chung với số mũ nhỏ nhất.",
        w: [
          [lcm(a, b), "Đó là bội chung nhỏ nhất, không phải ước chung lớn nhất."],
          [g % 2 === 0 ? g / 2 : 1, "Đó là một ước chung, nhưng chưa phải ước chung lớn nhất."]
        ]
      };
    },
    () => {
      const [m, n] = two(2, 7);
      const k = R(2, 5);
      const [a, b] = [k * m, k * n];
      const l = lcm(a, b);
      return {
        p: t`Tại một bến xe, tuyến A cứ $${a}$ phút có một chuyến, tuyến B cứ $${b}$ phút có một chuyến. Hai tuyến vừa cùng xuất bến. Hỏi sau ít nhất bao nhiêu phút nữa hai tuyến lại cùng xuất bến?`,
        a: l,
        show: t`$${l}$ phút`,
        s: [
          t`Số phút cần tìm chia hết cho cả $${a}$ và $${b}$, và là số nhỏ nhất khác $0$, nên bằng $\text{BCNN}(${a}, ${b})$.`,
          t`Ta có $\text{ƯCLN}(${a}, ${b}) = ${gcd(a, b)}$.`,
          t`$\text{BCNN}(${a}, ${b}) = \frac{${a} \cdot ${b}}{${gcd(a, b)}} = ${l}$ phút.`
        ],
        key: gcd(a, b),
        hint: "Thời gian để hai tuyến gặp lại phải là bội của cả hai số phút.",
        w: [
          [a * b, "Sau khoảng thời gian này hai tuyến có gặp nhau, nhưng đây chưa phải lần sớm nhất. Hãy tìm bội chung nhỏ nhất."],
          [gcd(a, b), "Bạn đã tìm ước chung lớn nhất. Bài này cần bội chung nhỏ nhất."],
          [a + b, "Không cộng hai khoảng thời gian. Cần số phút chia hết cho cả hai."]
        ]
      };
    },
    () => {
      const [a, b] = until(() => [R(6, 12), R(8, 15)] as const, ([x, y]) => x < y && lcm(x, y) >= 24 && lcm(x, y) <= 90);
      const l = lcm(a, b);
      const r = R(1, a - 1);
      const n = l * R(2, Math.max(2, Math.floor(400 / l))) + r;
      const lo = n - R(1, l - 2);
      const hi = lo + l - 1;
      return {
        p: t`Số học sinh của một khối nằm trong khoảng từ $${lo}$ đến $${hi}$ em. Khi xếp hàng $${a}$ hay hàng $${b}$ thì đều thừa $${r}$ em. Hỏi khối đó có bao nhiêu học sinh?`,
        a: n,
        show: t`$${n}$ học sinh`,
        s: [
          t`Gọi số học sinh là $x$. Khi đó $x - ${r}$ chia hết cho cả $${a}$ và $${b}$.`,
          t`$\text{BCNN}(${a}, ${b}) = ${l}$ nên $x - ${r}$ là bội của $${l}$.`,
          t`Trong khoảng đã cho chỉ có $x - ${r} = ${n - r}$ phù hợp, suy ra $x = ${n}$.`
        ],
        key: l,
        hint: "Bớt đi số em bị thừa thì số còn lại chia hết cho cả hai số hàng.",
        w: [
          [n - r, `Bạn đã tìm đúng bội chung nhưng quên cộng lại ${r} em bị thừa.`],
          [n - 2 * r, `Phải cộng thêm ${r} em bị thừa, không phải trừ đi.`],
          [l + r, "Số này xếp hàng đúng nhưng không nằm trong khoảng đề cho."]
        ]
      };
    }
  ],

  "g6-c2": [
    () => {
      const [a, b] = two(6, 45);
      return {
        p: t`Tính $(-${a}) + ${b}$.`,
        a: b - a,
        s: [
          t`Hai số khác dấu: lấy số lớn hơn trừ số nhỏ hơn (không kể dấu): $${Math.max(a, b)} - ${Math.min(a, b)} = ${Math.abs(a - b)}$.`,
          t`Lấy dấu của số có phần số lớn hơn, được $${b - a}$.`
        ],
        key: Math.abs(a - b),
        hint: "Cộng hai số nguyên khác dấu: tìm hiệu hai phần số rồi đặt dấu của số có phần số lớn hơn.",
        w: [
          [a - b, "Đúng phần số nhưng sai dấu. Lấy dấu của số có phần số lớn hơn."],
          [-(a + b), "Đây là cách cộng hai số cùng âm. Hai số này khác dấu nên phải lấy hiệu."],
          [a + b, "Bạn đã bỏ quên dấu âm của số thứ nhất."]
        ]
      };
    },
    () => {
      const [a, b, c] = [R(10, 45), R(12, 55), R(5, 20)];
      const ans = -a + b - c;
      return {
        p: t`Tính giá trị biểu thức $S = (-${a}) + ${b} - ${c}$.`,
        a: ans,
        s: [t`Thực hiện từ trái sang phải: $(-${a}) + ${b} = ${b - a}$.`, t`Trừ tiếp $${c}$: $${b - a} - ${c} = ${ans}$.`],
        key: b - a,
        hint: "Tính lần lượt từ trái sang phải và giữ đúng dấu của kết quả trung gian.",
        w: [
          [-a + b + c, `Bạn đã cộng ${c} thay vì trừ.`],
          [a + b - c, "Bạn đã bỏ quên dấu âm của số thứ nhất."],
          [-a - b - c, `Số ${b} mang dấu cộng, không phải dấu trừ.`]
        ]
      };
    },
    () => {
      const [x, k, d] = [R(-12, -2), R(2, 5), R(5, 20)];
      const rhs = k * x - d;
      return {
        p: t`Tìm số nguyên $x$ biết $${k}x - ${d} = ${rhs}$.`,
        a: x,
        show: `$x = ${x}$`,
        s: [t`Chuyển $-${d}$ sang vế phải và đổi dấu: $${k}x = ${rhs} + ${d} = ${k * x}$.`, t`Chia hai vế cho $${k}$: $x = ${x}$.`],
        key: k * x,
        hint: "Chuyển số hạng tự do sang vế phải (nhớ đổi dấu) rồi chia cho hệ số của $x$.",
        w: [
          [-x, "Đúng phần số nhưng sai dấu. Số âm chia cho số dương phải ra số âm."],
          [k * x, `Bạn quên chia cho ${k}.`],
          [(rhs - d) / k, `Khi chuyển vế, $-${d}$ phải đổi thành $+${d}$.`]
        ]
      };
    },
    () => {
      const [a, k, b] = [R(5, 30), R(2, 6), R(2, 9)];
      const x = until(() => R(-9, 15), (v) => v !== b);
      const c = a - k * (x - b);
      return {
        p: t`Tìm số nguyên $x$ biết $${a} - ${k}(x - ${b}) = ${c}$.`,
        a: x,
        show: `$x = ${x}$`,
        s: [
          t`Coi $${k}(x - ${b})$ là số trừ: $${k}(x - ${b}) = ${a} - ${par(c)} = ${a - c}$.`,
          t`Chia cho $${k}$: $x - ${b} = ${x - b}$.`,
          t`Suy ra $x = ${x - b} + ${b} = ${x}$.`
        ],
        key: x - b,
        hint: "Tìm số trừ trước (số bị trừ trừ đi hiệu), sau đó tìm giá trị trong ngoặc.",
        w: [
          [2 * b - x, `Bạn bị nhầm dấu khi tìm $${k}(x - ${b})$. Số trừ bằng số bị trừ trừ đi hiệu.`],
          [x - b, `Đó là giá trị của $x - ${b}$. Bạn quên cộng lại ${b}.`],
          [x - 2 * b, `Khi chuyển $-${b}$ sang vế phải phải đổi thành $+${b}$.`]
        ]
      };
    }
  ],

  "g6-c3": [
    () => {
      const [m, n] = until(() => [R(2, 7), R(3, 9)] as const, ([x, y]) => x < y && gcd(x, y) === 1);
      const j = R(3, 15);
      return {
        p: t`Tính $\frac{${m}}{${n}}$ của $${n * j}$.`,
        a: m * j,
        s: [t`Muốn tìm $\frac{${m}}{${n}}$ của $${n * j}$, ta tính $${n * j} \cdot \frac{${m}}{${n}}$.`, t`$${n * j} : ${n} = ${j}$, rồi $${j} \cdot ${m} = ${m * j}$.`],
        key: j,
        hint: "Muốn tìm giá trị phân số của một số, lấy số đó nhân với phân số.",
        w: [
          [j, `Bạn mới tìm $\\frac{1}{${n}}$ của số đó, còn phải nhân với ${m}.`],
          [(n - m) * j, "Đó là phần còn lại sau khi đã lấy đi phân số đề cho."],
          [(n * n * j) / m, "Bạn đã chia cho phân số. Tìm giá trị phân số của một số thì phải nhân."]
        ]
      };
    },
    () => {
      const total = R(4, 15) * 20;
      const pct = pick([10, 15, 20, 25, 30]);
      const cut = (total * pct) / 100;
      return {
        p: t`Một bộ sách giá $${total}$ nghìn đồng được giảm $${pct}\%$. Hỏi giá bán sau khi giảm là bao nhiêu nghìn đồng?`,
        a: total - cut,
        show: t`$${total - cut}$ nghìn đồng`,
        s: [t`Số tiền được giảm: $${total} \cdot ${pct}\% = ${cut}$ nghìn đồng.`, t`Giá sau khi giảm: $${total} - ${cut} = ${total - cut}$ nghìn đồng.`],
        key: cut,
        hint: "Tính số tiền được giảm trước, sau đó lấy giá ban đầu trừ đi.",
        w: [
          [cut, "Đó là số tiền được giảm, không phải giá bán sau khi giảm."],
          [total + cut, "Giảm giá thì phải trừ đi, không phải cộng thêm."],
          [total - pct, `Giảm ${pct}% nghĩa là giảm ${pct} phần trăm của giá, không phải giảm ${pct} nghìn đồng.`]
        ]
      };
    },
    () => {
      const [m, n] = until(() => [R(2, 7), R(3, 9)] as const, ([x, y]) => x < y && gcd(x, y) === 1);
      const j = R(2, 12);
      return {
        p: t`An đã đọc $\frac{${m}}{${n}}$ quyển sách, tức là $${m * j}$ trang. Hỏi quyển sách có bao nhiêu trang?`,
        a: n * j,
        show: t`$${n * j}$ trang`,
        s: [
          t`$\frac{${m}}{${n}}$ quyển sách là $${m * j}$ trang nên số trang của quyển sách là $${m * j} : \frac{${m}}{${n}}$.`,
          t`$${m * j} : ${m} = ${j}$ trang ứng với $\frac{1}{${n}}$ quyển.`,
          t`Cả quyển có $${j} \cdot ${n} = ${n * j}$ trang.`
        ],
        key: j,
        hint: "Biết giá trị của một phân số, muốn tìm cả số thì lấy giá trị đó chia cho phân số.",
        w: [
          [j, `Đó mới là $\\frac{1}{${n}}$ quyển sách.`],
          [(n - m) * j, "Đó là số trang chưa đọc, đề hỏi cả quyển sách."],
          [(m * m * j) / n, "Bạn đã nhân với phân số. Tìm cả số khi biết một phần thì phải chia."]
        ]
      };
    },
    () => {
      const j = R(2, 9);
      const [p, q] = [pick([10, 20, 30, 40, 50]), pick([10, 20, 30, 40])];
      const base = 100 * j;
      const mid = j * (100 + p);
      const ans = (mid * (100 - q)) / 100;
      return {
        p: t`Một chiếc áo giá $${base}$ nghìn đồng. Cửa hàng tăng giá $${p}\%$, sau đó giảm $${q}\%$ so với giá mới. Hỏi giá cuối cùng là bao nhiêu nghìn đồng?`,
        a: ans,
        show: t`$${ans}$ nghìn đồng`,
        s: [
          t`Giá sau khi tăng: $${base} \cdot ${100 + p}\% = ${mid}$ nghìn đồng.`,
          t`Lần giảm tính trên giá mới: $${mid} \cdot ${100 - q}\% = ${ans}$ nghìn đồng.`
        ],
        key: mid,
        hint: "Lần giảm thứ hai tính trên giá sau khi tăng, không phải trên giá ban đầu.",
        w: [
          [(base * (100 + p - q)) / 100, "Không cộng trừ thẳng hai tỉ lệ phần trăm, vì hai lần tính trên hai mức giá khác nhau."],
          [mid, "Đó mới là giá sau khi tăng, còn phải tính lần giảm giá."],
          [(base * (100 - q)) / 100, "Bạn đã bỏ qua lần tăng giá."]
        ]
      };
    }
  ],

  "g6-c4": [
    () => {
      const [b, a] = until(() => [R(4, 20), R(6, 30)] as const, ([x, y]) => x < y);
      return {
        p: t`Một hình chữ nhật có chiều dài $${a}\text{ cm}$ và chiều rộng $${b}\text{ cm}$. Tính chu vi hình chữ nhật (cm).`,
        a: 2 * (a + b),
        unit: CM,
        s: [t`Chu vi hình chữ nhật: $C = 2(a + b)$.`, t`$C = 2 \cdot (${a} + ${b}) = 2 \cdot ${a + b} = ${2 * (a + b)}\text{ cm}$.`],
        key: a + b,
        hint: "Chu vi là tổng độ dài bốn cạnh.",
        w: [
          [a + b, "Đó mới là nửa chu vi. Bạn quên nhân 2."],
          [a * b, "Đó là số đo diện tích, không phải chu vi."],
          [2 * a + b, "Bạn mới cộng ba cạnh. Hình chữ nhật có hai chiều rộng."]
        ]
      };
    },
    () => {
      const a = R(6, 16);
      const b = a + R(4, 12);
      const h = R(2, 6) * 2;
      const ans = ((a + b) * h) / 2;
      return {
        p: t`Một mảnh đất hình thang có hai đáy lần lượt là $${a}\text{ m}$ và $${b}\text{ m}$, chiều cao $${h}\text{ m}$. Tính diện tích mảnh đất ($\text{m}^2$).`,
        a: ans,
        unit: M2,
        s: [t`Diện tích hình thang: $S = \frac{(a + b) \cdot h}{2}$.`, t`$S = \frac{(${a} + ${b}) \cdot ${h}}{2} = ${ans}\text{ m}^2$.`],
        key: a + b,
        hint: "Lấy tổng hai đáy nhân chiều cao rồi chia đôi.",
        diagramId: "geometry-basic",
        w: [
          [(a + b) * h, "Bạn quên chia đôi."],
          [b * h, "Bạn chỉ dùng một đáy, đó là diện tích hình chữ nhật."],
          [a * h, "Bạn chỉ dùng một đáy, đó là diện tích hình chữ nhật."]
        ]
      };
    },
    () => {
      const [w, d] = [R(4, 15), R(2, 10)];
      const l = w + d;
      const half = w + l;
      return {
        p: t`Một mảnh vườn hình chữ nhật có chu vi $${2 * half}\text{ m}$, chiều dài hơn chiều rộng $${d}\text{ m}$. Tính diện tích mảnh vườn ($\text{m}^2$).`,
        a: w * l,
        unit: M2,
        s: [
          t`Nửa chu vi: $${2 * half} : 2 = ${half}\text{ m}$.`,
          t`Chiều rộng: $(${half} - ${d}) : 2 = ${w}\text{ m}$; chiều dài: $${w} + ${d} = ${l}\text{ m}$.`,
          t`Diện tích: $${l} \cdot ${w} = ${w * l}\text{ m}^2$.`
        ],
        key: half,
        hint: "Tìm nửa chu vi, rồi giải bài toán tìm hai số khi biết tổng và hiệu.",
        w: [
          [((2 * half - d) / 2) * ((2 * half + d) / 2), "Bạn đã dùng cả chu vi làm tổng dài và rộng. Phải lấy nửa chu vi."],
          [half * d, "Diện tích là chiều dài nhân chiều rộng, không phải nửa chu vi nhân với hiệu."],
          [l * l, "Đó là diện tích hình vuông có cạnh bằng chiều dài."]
        ]
      };
    },
    () => {
      const c = pick([20, 25, 40, 50]);
      const step = c === 40 ? 2 : 1;
      const [a, b] = until(() => [R(4, 12) * step, R(3, 8) * step] as const, ([x, y]) => x > y && x <= 14);
      const [na, nb] = [(a * 100) / c, (b * 100) / c];
      return {
        p: t`Một căn phòng hình chữ nhật dài $${a}\text{ m}$, rộng $${b}\text{ m}$ được lát kín bằng gạch hình vuông cạnh $${c}\text{ cm}$. Hỏi cần bao nhiêu viên gạch (bỏ qua mạch vữa)?`,
        a: na * nb,
        show: t`$${na * nb}$ viên`,
        s: [
          t`Đổi $${a}\text{ m} = ${a * 100}\text{ cm}$, $${b}\text{ m} = ${b * 100}\text{ cm}$.`,
          t`Mỗi hàng dọc theo chiều dài có $${a * 100} : ${c} = ${na}$ viên, và có $${b * 100} : ${c} = ${nb}$ hàng.`,
          t`Số viên gạch: $${na} \cdot ${nb} = ${na * nb}$ viên.`
        ],
        key: na,
        hint: "Đổi về cùng một đơn vị trước khi tính.",
        w: [
          [(a * b * 100) / c, "Kiểm tra lại phép đổi đơn vị: $1\\text{ m}^2 = 10\\,000\\text{ cm}^2$, và phải chia cho diện tích một viên gạch."],
          [(a * b * 10000) / c, "Bạn đã chia cho cạnh viên gạch. Phải chia cho diện tích viên gạch."],
          [na + nb, "Phải nhân số viên mỗi hàng với số hàng, không phải cộng."]
        ]
      };
    }
  ],

  "g6-c5": [
    () => {
      const [b, a] = until(() => [R(5, 20), R(8, 32)] as const, ([x, y]) => y > x + 1);
      const c = R(4, 18);
      return {
        p: t`Điều tra môn thể thao yêu thích của một khối: bóng đá có $${a}$ bạn, cầu lông có $${b}$ bạn, bơi có $${c}$ bạn. Hỏi số bạn thích bóng đá nhiều hơn số bạn thích cầu lông bao nhiêu?`,
        a: a - b,
        show: t`$${a - b}$ bạn`,
        s: [t`Đọc số liệu: bóng đá $${a}$ bạn, cầu lông $${b}$ bạn.`, t`Chênh lệch: $${a} - ${b} = ${a - b}$ bạn.`],
        key: a,
        hint: "Chọn đúng hai số liệu cần so sánh rồi lấy hiệu.",
        w: [
          [a + b, "Đó là tổng số bạn thích hai môn, đề hỏi nhiều hơn bao nhiêu."],
          [Math.abs(a - c), "Bạn đã so sánh bóng đá với bơi."],
          [Math.abs(b - c), "Bạn đã so sánh cầu lông với bơi."]
        ]
      };
    },
    () => {
      const n = pick([20, 25, 50]);
      const k = until(() => R(3, n - 3), (v) => v * 2 !== n);
      const pct = (k * 100) / n;
      return {
        p: t`Tung một đồng xu $${n}$ lần, có $${k}$ lần xuất hiện mặt Ngửa. Tính xác suất thực nghiệm xuất hiện mặt Ngửa (theo $\%$).`,
        a: pct,
        unit: t`\%`,
        s: [t`Xác suất thực nghiệm: $\frac{${k}}{${n}}$.`, t`Đổi sang phần trăm: $\frac{${k}}{${n}} \cdot 100\% = ${pct}\%$.`],
        key: t`${k}/${n}`,
        hint: "Lấy số lần xuất hiện mặt Ngửa chia cho tổng số lần tung.",
        w: [
          [100 - pct, "Đó là xác suất thực nghiệm của mặt Sấp."],
          [k, "Đó là số lần xuất hiện, chưa phải tỉ lệ phần trăm."],
          [50, "50% là khả năng dự đoán. Xác suất thực nghiệm phải tính từ kết quả đã tung."]
        ]
      };
    },
    () => {
      const [n1, d1, n2, d2] = until(
        () => [R(2, 9), R(4, 10), R(2, 9), R(4, 10)] as const,
        ([p, x, q, y]) => x !== y && p !== q && (p * x + q * y) % (p + q) === 0
      );
      const total = n1 * d1 + n2 * d2;
      return {
        p: t`Trong một nhóm có $${n1}$ bạn được $${d1}$ điểm và $${n2}$ bạn được $${d2}$ điểm. Tính điểm trung bình của nhóm.`,
        a: total / (n1 + n2),
        show: t`$${total / (n1 + n2)}$ điểm`,
        s: [
          t`Tổng số điểm: $${n1} \cdot ${d1} + ${n2} \cdot ${d2} = ${total}$.`,
          t`Số bạn: $${n1} + ${n2} = ${n1 + n2}$.`,
          t`Điểm trung bình: $${total} : ${n1 + n2} = ${total / (n1 + n2)}$.`
        ],
        key: total,
        hint: "Tính tổng điểm của cả nhóm rồi chia cho số bạn.",
        w: [
          [(d1 + d2) / 2, "Bạn đã lấy trung bình hai mức điểm mà chưa tính số bạn ở mỗi mức."],
          [total, "Đó là tổng số điểm, còn phải chia cho số bạn."]
        ]
      };
    },
    () => {
      const k = R(3, 6);
      const m = R(10, 30);
      const up = R(1, 5);
      const x = (m + up) * (k + 1) - m * k;
      return {
        p: t`Trung bình cộng của $${k}$ số là $${m}$. Thêm một số nữa thì trung bình cộng của $${k + 1}$ số là $${m + up}$. Tìm số được thêm vào.`,
        a: x,
        s: [
          t`Tổng $${k}$ số ban đầu: $${m} \cdot ${k} = ${m * k}$.`,
          t`Tổng $${k + 1}$ số: $${m + up} \cdot ${k + 1} = ${(m + up) * (k + 1)}$.`,
          t`Số thêm vào: $${(m + up) * (k + 1)} - ${m * k} = ${x}$.`
        ],
        key: m * k,
        hint: "Từ trung bình cộng hãy suy ra tổng các số ở mỗi trường hợp.",
        w: [
          [up, "Đó là hiệu hai trung bình cộng. Phải lấy hiệu hai tổng."],
          [m + up, "Số thêm vào phải lớn hơn trung bình mới, vì nó kéo trung bình tăng lên."],
          [up * (k + 1), "Bạn còn thiếu phần bằng trung bình cũ."]
        ]
      };
    }
  ],

  // ==================== LỚP 7 ====================
  "g7-c1": [
    () => {
      const a = R(4, 20);
      return {
        p: t`Tính $\sqrt{${a * a}}$.`,
        a,
        s: [t`Ta tìm số không âm có bình phương bằng $${a * a}$.`, t`Vì $${a}^2 = ${a * a}$ và $${a} \ge 0$ nên $\sqrt{${a * a}} = ${a}$.`],
        key: t`${a}^2`,
        hint: "Căn bậc hai số học của một số là số không âm có bình phương bằng số đó.",
        w: [
          [(a * a) / 2, "Bạn đã chia đôi. Căn bậc hai là số mà bình phương lên thì được số đã cho."],
          [-a, "Căn bậc hai số học luôn không âm."],
          [a * a, "Bạn chưa lấy căn."]
        ]
      };
    },
    () => {
      const [a, b] = [R(3, 12), R(2, 9)];
      return {
        p: t`Tính giá trị biểu thức $M = \sqrt{${a * a}} + 2\sqrt{${b * b}}$.`,
        a: a + 2 * b,
        s: [t`Ta có $\sqrt{${a * a}} = ${a}$ và $\sqrt{${b * b}} = ${b}$.`, t`$M = ${a} + 2 \cdot ${b} = ${a + 2 * b}$.`],
        key: a,
        hint: "Tính từng căn trước, sau đó nhân rồi cộng.",
        w: [
          [a + b, "Bạn quên nhân 2 ở số hạng thứ hai."],
          [2 * (a + b), "Số 2 chỉ nhân với căn thứ hai."],
          [a * a + 2 * b * b, "Bạn chưa lấy căn."]
        ]
      };
    },
    () => {
      const [a, b] = two(2, 20);
      return {
        p: t`Có hai giá trị của $x$ thỏa mãn $|x - ${a}| = ${b}$. Tìm giá trị nhỏ hơn.`,
        a: a - b,
        show: `$x = ${a - b}$`,
        s: [t`$|x - ${a}| = ${b}$ nên $x - ${a} = ${b}$ hoặc $x - ${a} = -${b}$.`, t`Suy ra $x = ${a + b}$ hoặc $x = ${a - b}$.`, t`Giá trị nhỏ hơn là $x = ${a - b}$.`],
        key: a + b,
        hint: "Biểu thức trong dấu giá trị tuyệt đối có thể bằng một số dương hoặc số đối của nó.",
        w: [
          [a + b, "Đó là giá trị lớn hơn trong hai giá trị."],
          [b - a, "Bạn bị nhầm dấu khi chuyển vế."],
          [-a - b, `Khi chuyển $-${a}$ sang vế phải phải đổi thành $+${a}$.`]
        ]
      };
    },
    () => {
      const [k, a, b] = until(() => [R(2, 5), R(1, 9), R(3, 15)] as const, ([p, q, r]) => r > q && (q + r) % p === 0);
      return {
        p: t`Tìm số dương $x$ biết $(${k}x - ${a})^2 = ${b * b}$.`,
        a: (a + b) / k,
        show: `$x = ${(a + b) / k}$`,
        s: [
          t`Vì $${b * b} = ${b}^2 = (-${b})^2$ nên $${k}x - ${a} = ${b}$ hoặc $${k}x - ${a} = -${b}$.`,
          t`Trường hợp 1: $${k}x = ${a + b}$, $x = ${(a + b) / k}$ (nhận).`,
          t`Trường hợp 2: $${k}x = ${a - b}$ nên $x < 0$ (loại).`
        ],
        key: a + b,
        hint: "Hai số có cùng bình phương khi chúng bằng nhau hoặc đối nhau.",
        w: [
          [a + b, `Đó là giá trị của $${k}x$. Bạn quên chia cho ${k}.`],
          [(a + b * b) / k, "Bạn quên lấy căn bậc hai của vế phải."],
          [(b - a) / k, `Khi chuyển $-${a}$ sang vế phải phải đổi thành $+${a}$.`]
        ]
      };
    }
  ],

  "g7-c2": [
    () => {
      const [a, c, q] = [R(2, 9), R(2, 9), R(2, 8)];
      return {
        p: t`Tìm $x$ trong tỉ lệ thức $\frac{x}{${a}} = \frac{${c * q}}{${c}}$.`,
        a: a * q,
        show: `$x = ${a * q}$`,
        s: [t`Từ tỉ lệ thức suy ra $x \cdot ${c} = ${a} \cdot ${c * q}$.`, t`$x = \frac{${a} \cdot ${c * q}}{${c}} = ${a * q}$.`],
        key: a * c * q,
        hint: "Trong tỉ lệ thức, tích hai số hạng chéo nhau bằng nhau.",
        w: [
          [q, `Đó mới là giá trị của tỉ số. Còn phải nhân với ${a}.`],
          [a * c * q, `Bạn quên chia cho ${c}.`],
          [(c * c * q) / a, "Bạn đã ghép sai tích chéo."]
        ]
      };
    },
    () => {
      const [a, b] = two(2, 8);
      const k = R(3, 9);
      return {
        p: t`Cho $\frac{x}{${a}} = \frac{y}{${b}}$ và $x + y = ${(a + b) * k}$. Tìm $x$.`,
        a: a * k,
        show: `$x = ${a * k}$`,
        s: [
          t`Tính chất dãy tỉ số bằng nhau: $\frac{x}{${a}} = \frac{y}{${b}} = \frac{x + y}{${a} + ${b}} = \frac{${(a + b) * k}}{${a + b}} = ${k}$.`,
          t`Suy ra $x = ${a} \cdot ${k} = ${a * k}$.`
        ],
        key: k,
        hint: "Dùng tính chất dãy tỉ số bằng nhau để xuất hiện tổng $x + y$.",
        w: [
          [k, `Đó là giá trị chung của các tỉ số. Còn phải nhân với ${a}.`],
          [b * k, "Đó là giá trị của $y$."],
          [((a + b) * k) / 2, "Hai số không bằng nhau nên không chia đôi tổng."]
        ]
      };
    },
    () => {
      const [n, d, m] = until(
        () => [R(4, 20), R(3, 15), R(4, 30)] as const,
        ([x, y, z]) => x !== z && (x * y) % z === 0 && (x * y) / z >= 2
      );
      return {
        p: t`$${n}$ công nhân làm xong một công việc trong $${d}$ ngày. Hỏi $${m}$ công nhân (năng suất như nhau) làm xong công việc đó trong bao nhiêu ngày?`,
        a: (n * d) / m,
        show: t`$${(n * d) / m}$ ngày`,
        s: [
          t`Số công nhân và số ngày là hai đại lượng tỉ lệ nghịch nên tích của chúng không đổi.`,
          t`Khối lượng công việc: $${n} \cdot ${d} = ${n * d}$ ngày công.`,
          t`Số ngày cần tìm: $${n * d} : ${m} = ${(n * d) / m}$ ngày.`
        ],
        key: n * d,
        hint: "Nhiều người hơn thì làm nhanh hơn: hai đại lượng tỉ lệ nghịch.",
        w: [
          [(m * d) / n, "Bạn đã coi hai đại lượng là tỉ lệ thuận. Nhiều người hơn thì số ngày phải ít đi."],
          [n * d, `Đó là tổng số ngày công, còn phải chia cho ${m} người.`],
          [d + n - m, "Số ngày không thay đổi theo phép cộng trừ số người."]
        ]
      };
    },
    () => {
      const [a, b, c] = until(() => [R(2, 6), R(3, 8), R(4, 10)] as const, ([x, y, z]) => x < y && y < z);
      const k = R(3, 12);
      return {
        p: t`Số cây trồng được của ba lớp 7A, 7B, 7C tỉ lệ với $${a}; ${b}; ${c}$. Lớp 7C trồng nhiều hơn lớp 7A là $${(c - a) * k}$ cây. Hỏi cả ba lớp trồng được bao nhiêu cây?`,
        a: (a + b + c) * k,
        show: t`$${(a + b + c) * k}$ cây`,
        s: [
          t`Gọi số cây của ba lớp là $x, y, z$. Ta có $\frac{x}{${a}} = \frac{y}{${b}} = \frac{z}{${c}} = \frac{z - x}{${c} - ${a}} = \frac{${(c - a) * k}}{${c - a}} = ${k}$.`,
          t`Cả ba lớp: $x + y + z = ${k} \cdot (${a} + ${b} + ${c}) = ${(a + b + c) * k}$ cây.`
        ],
        key: k,
        hint: "Đề cho hiệu $z - x$, hãy làm xuất hiện hiệu này trong dãy tỉ số bằng nhau.",
        w: [
          [c * k, "Đó mới là số cây của lớp 7C."],
          [(c - a) * k * (a + b + c), `Bạn quên chia cho hiệu ${c} - ${a}.`],
          [k, "Đó là giá trị chung của các tỉ số."]
        ]
      };
    }
  ],

  "g7-c3": [
    () => {
      const [a, m, b] = [R(2, 5), R(2, 6), R(1, 15)];
      const v = a * m * m - b;
      return {
        p: t`Tính giá trị của đa thức $P(x) = ${a}x^2 - ${b}$ tại $x = ${m}$.`,
        a: v,
        s: [t`Thay $x = ${m}$: $P(${m}) = ${a} \cdot ${m}^2 - ${b}$.`, t`$P(${m}) = ${a} \cdot ${m * m} - ${b} = ${v}$.`],
        key: a * m * m,
        hint: "Thay giá trị của $x$ vào, tính lũy thừa trước rồi mới nhân.",
        w: [
          [(a * m) ** 2 - b, "Bạn đã bình phương cả hệ số. Chỉ bình phương $x$."],
          [a * 2 * m - b, "Bình phương là nhân số đó với chính nó, không phải nhân 2."],
          [a * m * m + b, `Phải trừ ${b}, không phải cộng.`]
        ]
      };
    },
    () => {
      const [a, r] = [R(2, 7), nonZero(-6, 8)];
      const b = -a * r;
      return {
        p: t`Tìm nghiệm của đa thức $P(x) = ${a}x ${plus(b)}$.`,
        a: r,
        show: `$x = ${r}$`,
        s: [t`Cho $P(x) = 0$: $${a}x ${plus(b)} = 0$.`, t`Chuyển vế: $${a}x = ${-b}$.`, t`Chia cho $${a}$: $x = ${r}$.`],
        key: -b,
        hint: "Nghiệm của đa thức là giá trị của $x$ làm đa thức bằng 0.",
        w: [
          [-r, "Bạn quên đổi dấu khi chuyển vế."],
          [-b, `Bạn quên chia cho ${a}.`],
          [b, `Đó là hệ số tự do, chưa phải nghiệm.`]
        ]
      };
    },
    () => {
      const [r, s] = until(() => [R(2, 7), nonZero(-8, 8)] as const, ([x, y]) => x + y !== 0);
      const c = r * s;
      return {
        p: t`Tìm $m$ để đa thức $P(x) = x^2 + mx ${plus(c)}$ có một nghiệm là $x = ${r}$.`,
        a: -(r + s),
        show: `$m = ${-(r + s)}$`,
        s: [
          t`$x = ${r}$ là nghiệm nên $P(${r}) = 0$: $${r}^2 + ${r}m ${plus(c)} = 0$.`,
          t`Thu gọn: $${r}m = ${-(r * r + c)}$.`,
          t`Suy ra $m = ${-(r + s)}$.`
        ],
        key: -(r * r + c),
        hint: "Thay nghiệm đã cho vào đa thức rồi cho bằng 0.",
        w: [
          [r + s, "Bạn quên đổi dấu khi chuyển vế."],
          [-(r * r + c), `Bạn quên chia cho ${r}.`],
          [-s, `Bạn quên số hạng $x^2 = ${r * r}$.`]
        ]
      };
    },
    () => {
      const [b, d, n] = [R(1, 6), pick([-2, 2, 3]), R(3, 5)];
      const a = b + d;
      if (a <= 1) return MATH_TEMPLATES["g7-c3"][3]();
      return {
        p: t`Sau khi khai triển và thu gọn, đa thức $P(x) = (${a}x - ${b})^{${n}}$ có tổng tất cả các hệ số (kể cả hệ số tự do) bằng bao nhiêu?`,
        a: d ** n,
        s: [
          t`Tổng các hệ số của một đa thức bằng giá trị của đa thức tại $x = 1$.`,
          t`$P(1) = (${a} - ${b})^{${n}} = ${par(d)}^{${n}} = ${d ** n}$.`
        ],
        key: d,
        hint: "Không cần khai triển. Thử thay $x = 1$ vào đa thức.",
        w: [
          [a ** n - b ** n, "Không lũy thừa riêng từng số hạng. Phải tính trong ngoặc trước."],
          [n * d, "Lũy thừa không phải là nhân với số mũ."],
          [(a + b) ** n, `Trong ngoặc là phép trừ: ${a} - ${b}.`]
        ]
      };
    }
  ],

  "g7-c4": [
    () => {
      const x = until(() => R(25, 155), (v) => v !== 90);
      return {
        p: t`Cho hai góc kề bù $\widehat{xOy}$ và $\widehat{yOz}$, biết $\widehat{xOy} = ${x}^\circ$. Tính $\widehat{yOz}$.`,
        a: 180 - x,
        unit: DEG,
        s: [t`Hai góc kề bù có tổng bằng $180^\circ$.`, t`$\widehat{yOz} = 180^\circ - ${x}^\circ = ${180 - x}^\circ$.`],
        key: 180,
        hint: "Hai góc kề bù có tổng số đo bằng $180^\\circ$.",
        w: [
          [90 - x, "Tổng bằng $90^\\circ$ là hai góc phụ nhau. Hai góc kề bù có tổng $180^\\circ$."],
          [x, "Hai góc kề bù không nhất thiết bằng nhau. Bằng nhau là hai góc đối đỉnh."],
          [360 - x, "Tổng hai góc kề bù là $180^\\circ$, không phải $360^\\circ$."]
        ]
      };
    },
    () => {
      const x = until(() => R(35, 145), (v) => v !== 90);
      return {
        p: t`Hai đường thẳng song song $a$ và $b$ bị đường thẳng $c$ cắt tại $A$ và $B$. Biết một góc tạo thành tại $A$ bằng $${x}^\circ$. Tính số đo góc trong cùng phía với nó tại $B$.`,
        a: 180 - x,
        unit: DEG,
        s: [t`Vì $a \parallel b$ nên hai góc trong cùng phía bù nhau.`, t`Góc cần tìm: $180^\circ - ${x}^\circ = ${180 - x}^\circ$.`],
        key: 180,
        hint: "Phân biệt cặp góc bằng nhau (so le trong, đồng vị) với cặp góc bù nhau (trong cùng phía).",
        diagramId: "parallel-lines",
        w: [
          [x, "Bằng nhau là hai góc so le trong hoặc đồng vị. Hai góc trong cùng phía thì bù nhau."],
          [90 - x, "Hai góc trong cùng phía có tổng $180^\\circ$, không phải $90^\\circ$."],
          [x / 2, "Không có quan hệ chia đôi ở đây."]
        ]
      };
    },
    () => {
      const x = R(15, 75) * 2;
      const half = (180 - x) / 2;
      return {
        p: t`Cho hai góc kề bù $\widehat{xOy}$ và $\widehat{yOz}$, biết $\widehat{xOy} = ${x}^\circ$. Tia $Om$ là tia phân giác của $\widehat{yOz}$. Tính $\widehat{xOm}$.`,
        a: x + half,
        unit: DEG,
        s: [
          t`$\widehat{yOz} = 180^\circ - ${x}^\circ = ${180 - x}^\circ$ (hai góc kề bù).`,
          t`$\widehat{yOm} = ${180 - x}^\circ : 2 = ${half}^\circ$ (tia phân giác).`,
          t`$\widehat{xOm} = \widehat{xOy} + \widehat{yOm} = ${x}^\circ + ${half}^\circ = ${x + half}^\circ$.`
        ],
        key: half,
        hint: "Tính góc $yOz$, rồi góc $yOm$, cuối cùng cộng hai góc kề nhau.",
        w: [
          [half, "Đó mới là góc $yOm$. Còn phải cộng góc $xOy$."],
          [180 - x, "Đó là góc $yOz$."],
          [x / 2 + (180 - x), "Bạn đã lấy phân giác của góc $xOy$ thay vì góc $yOz$."]
        ]
      };
    },
    () => {
      const [x, y] = two(25, 80);
      return {
        p: t`Cho hai tia $Ax$ và $By$ song song và cùng chiều. Điểm $O$ nằm giữa hai đường thẳng chứa hai tia đó sao cho $\widehat{xAO} = ${x}^\circ$, $\widehat{yBO} = ${y}^\circ$. Tính $\widehat{AOB}$.`,
        a: x + y,
        unit: DEG,
        s: [
          t`Qua $O$ kẻ tia $Oz$ song song và ngược chiều với $Ax$; khi đó $Oz$ cũng song song với $By$ và nằm giữa hai tia $OA$, $OB$.`,
          t`Các góc so le trong bằng nhau: $\widehat{AOz} = \widehat{xAO} = ${x}^\circ$, $\widehat{BOz} = \widehat{yBO} = ${y}^\circ$.`,
          t`$\widehat{AOB} = ${x}^\circ + ${y}^\circ = ${x + y}^\circ$.`
        ],
        key: x,
        hint: "Kẻ thêm qua $O$ một đường thẳng song song với hai tia đã cho.",
        w: [
          [180 - x - y, "Hai góc đã cho không phải hai góc của tam giác $AOB$."],
          [Math.abs(x - y), "Tia kẻ thêm nằm giữa $OA$ và $OB$ nên phải cộng hai góc, không phải trừ."],
          [360 - x - y, "Đó là góc lõm. Góc $AOB$ cần tìm nhỏ hơn $180^\\circ$."]
        ]
      };
    }
  ],

  "g7-c5": [
    () => {
      const [a, b] = [R(30, 80), R(30, 85)];
      return {
        p: t`Tam giác $ABC$ có $\widehat{A} = ${a}^\circ$, $\widehat{B} = ${b}^\circ$. Tính $\widehat{C}$.`,
        a: 180 - a - b,
        unit: DEG,
        s: [t`Tổng ba góc của tam giác bằng $180^\circ$.`, t`$\widehat{C} = 180^\circ - ${a}^\circ - ${b}^\circ = ${180 - a - b}^\circ$.`],
        key: a + b,
        hint: "Tổng ba góc trong một tam giác bằng $180^\\circ$.",
        w: [
          [a + b, "Đó là tổng hai góc đã biết. Còn phải lấy $180^\\circ$ trừ đi."],
          [180 - a, "Bạn quên trừ góc $B$."],
          [180 - b, "Bạn quên trừ góc $A$."]
        ]
      };
    },
    () => {
      const x = until(() => R(10, 65) * 2, (v) => v !== 60);
      const ans = (180 - x) / 2;
      return {
        p: t`Cho tam giác $ABC$ cân tại $A$ có $\widehat{A} = ${x}^\circ$. Tính $\widehat{B}$.`,
        a: ans,
        unit: DEG,
        s: [t`Tam giác $ABC$ cân tại $A$ nên $\widehat{B} = \widehat{C}$.`, t`$\widehat{B} = \frac{180^\circ - ${x}^\circ}{2} = ${ans}^\circ$.`],
        key: 180 - x,
        hint: "Trong tam giác cân, hai góc ở đáy bằng nhau.",
        diagramId: "triangle-basic",
        w: [
          [180 - x, "Đó là tổng hai góc ở đáy. Bạn quên chia đôi."],
          [x, "Góc $A$ là góc ở đỉnh. Hai góc bằng nhau là $B$ và $C$."],
          [180 - 2 * x, "Bạn đã coi góc $A$ là góc ở đáy."]
        ]
      };
    },
    () => {
      const g = R(2, 15) * 2;
      return {
        p: t`Tam giác $ABC$ có đường trung tuyến $AM$ và trọng tâm $G$. Biết $AG = ${g}\text{ cm}$, tính độ dài $AM$ (cm).`,
        a: (3 * g) / 2,
        unit: CM,
        s: [t`Trọng tâm chia trung tuyến theo tỉ lệ $AG = \frac{2}{3} AM$.`, t`$AM = \frac{3}{2} AG = \frac{3}{2} \cdot ${g} = ${(3 * g) / 2}\text{ cm}$.`],
        key: g / 2,
        hint: "Khoảng cách từ đỉnh đến trọng tâm bằng $\\frac{2}{3}$ độ dài trung tuyến.",
        w: [
          [g / 2, "Đó là độ dài $GM$, chưa phải cả trung tuyến $AM$."],
          [2 * g, "$G$ không phải trung điểm của $AM$."],
          [(2 * g) / 3, "Bạn đã nhân với $\\frac{2}{3}$. Biết $AG$, muốn tìm $AM$ thì phải chia cho $\\frac{2}{3}$."],
          [3 * g, "$AG$ bằng $\\frac{2}{3}$, không phải $\\frac{1}{3}$, trung tuyến."]
        ]
      };
    },
    () => {
      const x = R(15, 70) * 2;
      return {
        p: t`Tam giác $ABC$ có $\widehat{A} = ${x}^\circ$. Hai tia phân giác của $\widehat{B}$ và $\widehat{C}$ cắt nhau tại $I$. Tính $\widehat{BIC}$.`,
        a: 90 + x / 2,
        unit: DEG,
        s: [
          t`$\widehat{B} + \widehat{C} = 180^\circ - ${x}^\circ = ${180 - x}^\circ$.`,
          t`$\widehat{IBC} + \widehat{ICB} = \frac{\widehat{B} + \widehat{C}}{2} = ${(180 - x) / 2}^\circ$.`,
          t`Trong tam giác $BIC$: $\widehat{BIC} = 180^\circ - ${(180 - x) / 2}^\circ = ${90 + x / 2}^\circ$.`
        ],
        key: (180 - x) / 2,
        hint: "Tính tổng hai góc $B$ và $C$, chia đôi, rồi xét tam giác $BIC$.",
        w: [
          [(180 - x) / 2, "Đó là tổng hai góc $IBC$ và $ICB$. Còn phải lấy $180^\\circ$ trừ đi."],
          [180 - x, "Đó là tổng hai góc $B$ và $C$."],
          [2 * x, "Quan hệ gấp đôi chỉ đúng với tâm đường tròn ngoại tiếp, còn $I$ là giao điểm các tia phân giác."]
        ]
      };
    }
  ],

  // ==================== LỚP 8 ====================
  "g8-c1": [
    () => {
      const a = R(3, 15);
      return {
        p: t`Khai triển $(x + ${a})^2$. Hệ số của $x$ bằng bao nhiêu?`,
        a: 2 * a,
        s: [t`$(x + ${a})^2 = x^2 + 2 \cdot x \cdot ${a} + ${a}^2$.`, t`$= x^2 + ${2 * a}x + ${a * a}$ nên hệ số của $x$ là $${2 * a}$.`],
        key: t`2 \cdot ${a}`,
        hint: "Bình phương của một tổng: $(A + B)^2 = A^2 + 2AB + B^2$.",
        w: [
          [a, "Bạn quên nhân 2 ở số hạng $2AB$."],
          [a * a, "Đó là hệ số tự do."],
          [0, "$(A + B)^2$ không bằng $A^2 + B^2$. Bạn thiếu số hạng $2AB$."]
        ]
      };
    },
    () => {
      const n = pick([20, 30, 40, 50, 100]);
      const d = R(1, 4);
      const [a, b] = [n + d, n - d];
      return {
        p: t`Tính nhanh $H = ${a}^2 - ${b}^2$.`,
        a: a * a - b * b,
        s: [t`Áp dụng $A^2 - B^2 = (A - B)(A + B)$.`, t`$H = (${a} - ${b})(${a} + ${b}) = ${a - b} \cdot ${a + b} = ${a * a - b * b}$.`],
        key: a + b,
        hint: "Dùng hằng đẳng thức hiệu hai bình phương.",
        w: [
          [(a - b) ** 2, "$A^2 - B^2$ khác $(A - B)^2$."],
          [a + b, `Bạn quên nhân với hiệu ${a} - ${b}.`],
          [a * a + b * b, "Đề cho hiệu, không phải tổng hai bình phương."]
        ]
      };
    },
    () => {
      const [x, y] = [R(1, 9), nonZero(-6, 9)];
      const [s, p] = [x + y, x * y];
      return {
        p: t`Cho $x + y = ${s}$ và $xy = ${p}$. Tính $x^2 + y^2$.`,
        a: s * s - 2 * p,
        s: [t`Ta có $(x + y)^2 = x^2 + 2xy + y^2$ nên $x^2 + y^2 = (x + y)^2 - 2xy$.`, t`$x^2 + y^2 = ${par(s)}^2 - 2 \cdot ${par(p)} = ${s * s - 2 * p}$.`],
        key: s * s,
        hint: "Biểu diễn $x^2 + y^2$ qua $x + y$ và $xy$.",
        w: [
          [s * s, "$(x + y)^2$ không bằng $x^2 + y^2$. Bạn quên trừ $2xy$."],
          [s * s - p, "Phải trừ $2xy$, bạn mới trừ một lần $xy$."],
          [s * s + 2 * p, "Phải trừ $2xy$, không phải cộng."]
        ]
      };
    },
    () => {
      const [h, c] = [R(1, 9), nonZero(-15, 20)];
      return {
        p: t`Tìm giá trị lớn nhất của biểu thức $P = -x^2 + ${2 * h}x ${plus(c)}$.`,
        a: h * h + c,
        s: [
          t`$P = -(x^2 - ${2 * h}x + ${h * h}) + ${h * h} ${plus(c)}$.`,
          t`$P = -(x - ${h})^2 ${plus(h * h + c)}$.`,
          t`Vì $-(x - ${h})^2 \le 0$ nên $P \le ${h * h + c}$. Dấu bằng xảy ra khi $x = ${h}$.`
        ],
        key: h * h,
        hint: "Đưa về dạng hằng số trừ đi một bình phương.",
        w: [
          [c - h * h, `Khi thêm $${h * h}$ vào trong ngoặc có dấu trừ phía trước thì phải cộng bù $${h * h}$ ở ngoài.`],
          [h, "Đó là giá trị của $x$ làm $P$ lớn nhất, đề hỏi giá trị của $P$."],
          [c, "Đó là giá trị của $P$ khi $x = 0$."]
        ]
      };
    }
  ],

  "g8-c2": [
    () => {
      const [k, r] = [R(2, 6), nonZero(-7, 9)];
      const a = until(() => R(1, 9), (v) => v !== -r);
      return {
        p: t`Phân thức $\frac{x + ${a}}{${k}x ${plus(-k * r)}}$ không xác định khi $x$ bằng bao nhiêu?`,
        a: r,
        show: `$x = ${r}$`,
        s: [t`Phân thức không xác định khi mẫu bằng 0: $${k}x ${plus(-k * r)} = 0$.`, t`$${k}x = ${k * r}$ nên $x = ${r}$.`],
        key: k * r,
        hint: "Phân thức xác định khi mẫu khác 0.",
        w: [
          [-a, "Bạn đã cho tử bằng 0. Phải xét mẫu."],
          [-r, "Bạn quên đổi dấu khi chuyển vế."],
          [k * r, `Bạn quên chia cho ${k}.`]
        ]
      };
    },
    () => {
      const a = R(2, 9);
      const x = a + R(2, 12);
      return {
        p: t`Tính giá trị của phân thức $Q = \frac{x^2 - ${a * a}}{x + ${a}}$ tại $x = ${x}$.`,
        a: x - a,
        s: [t`Với $x \ne -${a}$: $Q = \frac{(x - ${a})(x + ${a})}{x + ${a}} = x - ${a}$.`, t`Thay $x = ${x}$: $Q = ${x} - ${a} = ${x - a}$.`],
        key: t`x - ${a}`,
        hint: "Phân tích tử thành nhân tử rồi rút gọn trước khi thay số.",
        w: [
          [x + a, `Bạn đã rút gọn nhầm nhân tử. Mẫu là $x + ${a}$ nên còn lại $x - ${a}$.`],
          [x * x - a * a, "Đó mới là giá trị của tử."],
          [x - a * a, "$x^2$ chia $x$ và số chia số riêng lẻ là rút gọn sai. Phải phân tích thành nhân tử."]
        ]
      };
    },
    () => {
      const [a, c] = until(() => [R(2, 9), R(3, 20)] as const, ([p, q]) => q !== 2 * p && q !== p);
      return {
        p: t`Tìm $x$ để giá trị của phân thức $\frac{x^2 - ${a * a}}{x - ${a}}$ bằng $${c}$.`,
        a: c - a,
        show: `$x = ${c - a}$`,
        s: [
          t`Điều kiện: $x \ne ${a}$.`,
          t`Rút gọn: $\frac{(x - ${a})(x + ${a})}{x - ${a}} = x + ${a}$.`,
          t`$x + ${a} = ${c}$ nên $x = ${c - a}$ (thỏa mãn điều kiện).`
        ],
        key: t`x + ${a}`,
        hint: "Tìm điều kiện, rút gọn phân thức rồi giải phương trình.",
        w: [
          [c + a, `Rút gọn xong phải còn $x + ${a}$, không phải $x - ${a}$.`],
          [a, `$x = ${a}$ làm mẫu bằng 0 nên không được nhận.`],
          [c, `Bạn quên trừ ${a} sau khi rút gọn.`]
        ]
      };
    },
    () => {
      const n = pick([4, 6, 8, 9, 10, 12, 14, 15, 16, 18, 20, 24]);
      const b = R(1, n - 1);
      const a = n - b;
      const divisors = Array.from({ length: n }, (_, i) => i + 1).filter((v) => n % v === 0);
      return {
        p: t`Có bao nhiêu số nguyên $x$ để phân thức $\frac{x + ${a}}{x - ${b}}$ nhận giá trị nguyên?`,
        a: 2 * divisors.length,
        show: t`$${2 * divisors.length}$ giá trị`,
        s: [
          t`$\frac{x + ${a}}{x - ${b}} = \frac{(x - ${b}) + ${n}}{x - ${b}} = 1 + \frac{${n}}{x - ${b}}$.`,
          t`Phân thức nguyên khi $x - ${b}$ là ước của $${n}$.`,
          t`$${n}$ có $${divisors.length}$ ước dương là $${divisors.join("; ")}$ và $${divisors.length}$ ước âm, nên có $${2 * divisors.length}$ giá trị của $x$.`
        ],
        key: n,
        hint: "Tách phân thức thành một số nguyên cộng với phân thức có tử là số.",
        w: [
          [divisors.length, "Bạn quên các ước âm."],
          [n, "Đó là số cần tìm ước, đề hỏi có bao nhiêu giá trị của $x$."],
          [2 * divisors.length - 1, "Hãy đếm lại đủ cả ước âm và ước dương. Mỗi ước cho một giá trị của $x$."]
        ]
      };
    }
  ],

  "g8-c3": [
    () => {
      const [a, m, b] = [nonZero(-5, 6), R(2, 8), nonZero(-9, 9)];
      const v = a * m + b;
      return {
        p: t`Cho hàm số $y = ${co(a)}x ${plus(b)}$. Tính giá trị của $y$ khi $x = ${m}$.`,
        a: v,
        show: `$y = ${v}$`,
        s: [t`Thay $x = ${m}$: $y = ${a} \cdot ${m} ${plus(b)}$.`, t`$y = ${a * m} ${plus(b)} = ${v}$.`],
        key: a * m,
        hint: "Thay giá trị của $x$ vào công thức hàm số.",
        w: [
          [a * m - b, "Bạn bị nhầm dấu của hệ số tự do."],
          [a + m + b, "Hệ số đứng trước $x$ là phép nhân, không phải phép cộng."],
          [a * (m + b), "Chỉ nhân hệ số với $x$, không nhân với hệ số tự do."]
        ]
      };
    },
    () => {
      const [a, r, c] = [R(2, 6), nonZero(-5, 9), R(1, 10)];
      const b = c - a * r;
      if (b === 0) return MATH_TEMPLATES["g8-c3"][1]();
      return {
        p: t`Giải phương trình $${a}x ${plus(b)} = ${c}$.`,
        a: r,
        show: `$x = ${r}$`,
        s: [t`Chuyển vế và đổi dấu: $${a}x = ${c} ${plus(-b)} = ${c - b}$.`, t`Chia hai vế cho $${a}$: $x = ${r}$.`],
        key: c - b,
        hint: "Chuyển số hạng tự do sang vế phải (nhớ đổi dấu) rồi chia cho hệ số của $x$.",
        w: [
          [c - b, `Bạn quên chia cho ${a}.`],
          [(c + b) / a, "Bạn quên đổi dấu khi chuyển vế."],
          [-r, "Kiểm tra lại dấu của kết quả bằng cách thay ngược vào phương trình."]
        ]
      };
    },
    () => {
      const [a, c, x, b] = until(
        () => [R(3, 9), R(1, 7), nonZero(-6, 9), nonZero(-12, 12)] as const,
        ([p, q, r, s]) => p > q + 1 && (p - q) * r + s !== 0
      );
      const d = (a - c) * x + b;
      return {
        p: t`Giải phương trình $${a}x ${plus(b)} = ${co(c)}x ${plus(d)}$.`,
        a: x,
        show: `$x = ${x}$`,
        s: [
          t`Chuyển các hạng tử chứa $x$ sang một vế: $${a}x - ${co(c)}x = ${d} ${plus(-b)}$.`,
          t`Thu gọn: $${a - c}x = ${d - b}$.`,
          t`$x = ${x}$.`
        ],
        key: d - b,
        hint: "Đưa các hạng tử chứa $x$ về một vế, các số về vế kia.",
        w: [
          [(d - b) / (a + c), `Khi chuyển $${co(c)}x$ sang vế trái phải đổi dấu thành trừ.`],
          [(d + b) / (a - c), "Bạn quên đổi dấu hệ số tự do khi chuyển vế."],
          [d - b, `Bạn quên chia cho ${a - c}.`],
          [-x, "Kiểm tra lại dấu bằng cách thay ngược vào phương trình."]
        ]
      };
    },
    () => {
      const [v1, v2, S] = until(
        () => [pick([30, 40, 45, 50, 60]), pick([30, 40, 45, 50, 60]), R(3, 30) * 10] as const,
        ([p, q, s]) => p !== q && s % p === 0 && s % q === 0
      );
      const T = S / v1 + S / v2;
      return {
        p: t`Một ô tô đi từ $A$ đến $B$ với tốc độ $${v1}\text{ km/h}$ rồi quay về $A$ với tốc độ $${v2}\text{ km/h}$. Tổng thời gian cả đi và về là $${T}$ giờ (không kể thời gian nghỉ). Tính quãng đường $AB$ (km).`,
        a: S,
        unit: t`\text{ km}`,
        s: [
          t`Gọi quãng đường $AB$ là $x$ (km), $x > 0$.`,
          t`Thời gian đi là $\frac{x}{${v1}}$, thời gian về là $\frac{x}{${v2}}$ nên $\frac{x}{${v1}} + \frac{x}{${v2}} = ${T}$.`,
          t`Quy đồng: $\frac{(${v1} + ${v2})x}{${v1 * v2}} = ${T}$, suy ra $x = ${S}$ (thỏa mãn).`
        ],
        key: t`x/${v1}`,
        hint: "Gọi quãng đường là $x$, biểu diễn thời gian đi và về theo $x$.",
        w: [
          [((v1 + v2) / 2) * (T / 2), "Không lấy trung bình cộng hai tốc độ, vì thời gian đi và về khác nhau."],
          [2 * S, "Đó là tổng quãng đường cả đi và về."],
          [(v1 + v2) * T, "Không nhân tổng hai tốc độ với tổng thời gian."]
        ]
      };
    }
  ],

  "g8-c4": [
    () => {
      const [a, b, c] = [R(60, 110), R(60, 110), R(60, 110)];
      const d = 360 - a - b - c;
      return {
        p: t`Tứ giác $ABCD$ có $\widehat{A} = ${a}^\circ$, $\widehat{B} = ${b}^\circ$, $\widehat{C} = ${c}^\circ$. Tính $\widehat{D}$.`,
        a: d,
        unit: DEG,
        s: [t`Tổng các góc của một tứ giác bằng $360^\circ$.`, t`$\widehat{D} = 360^\circ - (${a}^\circ + ${b}^\circ + ${c}^\circ) = ${d}^\circ$.`],
        key: a + b + c,
        hint: "Tổng bốn góc của một tứ giác bằng $360^\\circ$.",
        w: [
          [a + b + c, "Đó là tổng ba góc đã biết."],
          [180 - b, "Hai góc bất kì của tứ giác không nhất thiết bù nhau."],
          [b, "Hai góc đối chỉ chắc chắn bằng nhau khi tứ giác là hình bình hành."]
        ]
      };
    },
    () => {
      const [am, k, an] = [R(2, 6), R(2, 4), R(3, 8)];
      const [mb, nc] = [am * k, an * k];
      return {
        p: t`Cho $\triangle ABC$ có $MN \parallel BC$ ($M \in AB$, $N \in AC$). Biết $AM = ${am}\text{ cm}$, $MB = ${mb}\text{ cm}$, $AN = ${an}\text{ cm}$. Tính $NC$ (cm).`,
        a: nc,
        unit: CM,
        s: [t`Theo định lý Thalès: $\frac{AM}{MB} = \frac{AN}{NC}$.`, t`$\frac{${am}}{${mb}} = \frac{${an}}{NC}$ nên $NC = \frac{${mb} \cdot ${an}}{${am}} = ${nc}\text{ cm}$.`],
        key: mb * an,
        hint: "Đường thẳng song song với một cạnh của tam giác định ra trên hai cạnh kia các đoạn thẳng tỉ lệ.",
        diagramId: "thales",
        w: [
          [an + mb - am, "Các đoạn thẳng tỉ lệ với nhau, không phải hơn kém nhau cùng một số."],
          [an + nc, "Đó là độ dài $AC$."],
          [mb, "$NC$ không nhất thiết bằng $MB$."]
        ]
      };
    },
    () => {
      const [am, mb, bc] = until(
        () => [R(2, 8), R(2, 9), R(6, 36)] as const,
        ([x, y, z]) => (z * x) % (x + y) === 0 && x !== y && (z * x) / (x + y) >= 2
      );
      const mn = (bc * am) / (am + mb);
      return {
        p: t`Cho $\triangle ABC$, điểm $M$ thuộc cạnh $AB$ sao cho $AM = ${am}\text{ cm}$, $MB = ${mb}\text{ cm}$. Qua $M$ kẻ đường thẳng song song với $BC$, cắt $AC$ tại $N$. Biết $BC = ${bc}\text{ cm}$, tính $MN$ (cm).`,
        a: mn,
        unit: CM,
        s: [
          t`$AB = AM + MB = ${am} + ${mb} = ${am + mb}\text{ cm}$.`,
          t`Vì $MN \parallel BC$ nên $\frac{MN}{BC} = \frac{AM}{AB} = \frac{${am}}{${am + mb}}$.`,
          t`$MN = ${bc} \cdot \frac{${am}}{${am + mb}} = ${mn}\text{ cm}$.`
        ],
        key: am + mb,
        hint: "Tỉ số cần dùng là $\\frac{AM}{AB}$, nên phải tính $AB$ trước.",
        w: [
          [(bc * am) / mb, "Bạn đã dùng tỉ số $\\frac{AM}{MB}$. Tỉ số đúng là $\\frac{AM}{AB}$."],
          [bc / 2, "$MN$ chỉ bằng nửa $BC$ khi $M$ là trung điểm của $AB$."],
          [(bc * mb) / (am + mb), "Bạn đã dùng tỉ số $\\frac{MB}{AB}$. Tỉ số đúng là $\\frac{AM}{AB}$."]
        ]
      };
    },
    () => {
      const [c, b, a] = until(
        () => [R(4, 15), R(4, 15), R(5, 24)] as const,
        ([x, y, z]) => x !== y && z < x + y && z > Math.abs(x - y) && (z * x) % (x + y) === 0
      );
      const bd = (a * c) / (b + c);
      return {
        p: t`Cho $\triangle ABC$ có $AB = ${c}\text{ cm}$, $AC = ${b}\text{ cm}$, $BC = ${a}\text{ cm}$. Đường phân giác trong của góc $A$ cắt $BC$ tại $D$. Tính $BD$ (cm).`,
        a: bd,
        unit: CM,
        s: [
          t`Tính chất đường phân giác: $\frac{BD}{DC} = \frac{AB}{AC} = \frac{${c}}{${b}}$.`,
          t`Suy ra $\frac{BD}{BD + DC} = \frac{${c}}{${c} + ${b}}$, tức là $\frac{BD}{${a}} = \frac{${c}}{${b + c}}$.`,
          t`$BD = \frac{${a} \cdot ${c}}{${b + c}} = ${bd}\text{ cm}$.`
        ],
        key: b + c,
        hint: "Đường phân giác chia cạnh đối diện thành hai đoạn tỉ lệ với hai cạnh kề.",
        w: [
          [a - bd, "Đó là độ dài $DC$."],
          [a / 2, "$D$ chỉ là trung điểm của $BC$ khi tam giác cân tại $A$."],
          [(a * c) / b, "Phải chia cho tổng $AB + AC$, không phải chỉ chia cho $AC$."]
        ]
      };
    }
  ],

  "g8-c5": [
    () => {
      const [a, b, c] = rightTriangle();
      return {
        p: t`Tam giác $ABC$ vuông tại $A$ có $AB = ${a}\text{ cm}$, $AC = ${b}\text{ cm}$. Tính cạnh huyền $BC$ (cm).`,
        a: c,
        unit: CM,
        s: [t`Định lý Pythagore: $BC^2 = AB^2 + AC^2 = ${a}^2 + ${b}^2 = ${c * c}$.`, t`$BC = \sqrt{${c * c}} = ${c}\text{ cm}$.`],
        key: c * c,
        hint: "Bình phương cạnh huyền bằng tổng bình phương hai cạnh góc vuông.",
        diagramId: "right-triangle",
        w: [
          [a + b, "Không cộng thẳng hai cạnh. Phải cộng hai bình phương rồi lấy căn."],
          [c * c, "Đó là $BC^2$. Bạn quên lấy căn bậc hai."],
          [Math.abs(a - b), "Cạnh huyền là cạnh lớn nhất nên không thể là hiệu hai cạnh góc vuông."]
        ]
      };
    },
    () => {
      const [a, b, c] = rightTriangle();
      return {
        p: t`Tam giác $ABC$ vuông tại $A$ có cạnh huyền $BC = ${c}\text{ cm}$ và $AB = ${a}\text{ cm}$. Tính $AC$ (cm).`,
        a: b,
        unit: CM,
        s: [t`Định lý Pythagore: $AC^2 = BC^2 - AB^2 = ${c}^2 - ${a}^2 = ${b * b}$.`, t`$AC = \sqrt{${b * b}} = ${b}\text{ cm}$.`],
        key: b * b,
        hint: "Muốn tìm cạnh góc vuông, lấy bình phương cạnh huyền trừ bình phương cạnh góc vuông kia.",
        diagramId: "right-triangle",
        w: [
          [c - a, "Không trừ thẳng hai cạnh. Phải trừ hai bình phương rồi lấy căn."],
          [b * b, "Đó là $AC^2$. Bạn quên lấy căn bậc hai."],
          [c + a, "Cạnh góc vuông phải nhỏ hơn cạnh huyền."]
        ]
      };
    },
    () => {
      const [m, n] = until(() => two(1, 5), ([x, y]) => gcd(x, y) === 1);
      const j = R(2, 9);
      const [s1, s2] = [m * m * j, n * n * j];
      return {
        p: t`Cho $\triangle ABC$ đồng dạng với $\triangle DEF$, biết $\frac{AB}{DE} = \frac{${m}}{${n}}$ và diện tích $\triangle ABC$ bằng $${s1}\text{ cm}^2$. Tính diện tích $\triangle DEF$ ($\text{cm}^2$).`,
        a: s2,
        unit: t`\text{ cm}^2`,
        s: [
          t`Tỉ số diện tích hai tam giác đồng dạng bằng bình phương tỉ số đồng dạng: $\frac{S_{ABC}}{S_{DEF}} = \left(\frac{${m}}{${n}}\right)^2 = \frac{${m * m}}{${n * n}}$.`,
          t`$S_{DEF} = ${s1} \cdot \frac{${n * n}}{${m * m}} = ${s2}\text{ cm}^2$.`
        ],
        key: n * n,
        hint: "Tỉ số diện tích bằng bình phương tỉ số đồng dạng.",
        w: [
          [m * n * j, "Bạn quên bình phương tỉ số đồng dạng."],
          [(s1 * m * m) / (n * n), "Bạn đã nhân ngược tỉ số."],
          [s1 + n * n - m * m, "Hai diện tích tỉ lệ với nhau, không phải hơn kém nhau."]
        ]
      };
    },
    () => {
      const k = R(1, 6);
      const [a, b, c, h] = Math.random() < 0.8 ? [15 * k, 20 * k, 25 * k, 12 * k] : [65, 156, 169, 60];
      const [ab, ac] = Math.random() < 0.5 ? [a, b] : [b, a];
      return {
        p: t`Tam giác $ABC$ vuông tại $A$ có $AB = ${ab}\text{ cm}$, $AC = ${ac}\text{ cm}$, đường cao $AH$. Tính $AH$ (cm).`,
        a: h,
        unit: CM,
        s: [
          t`$BC = \sqrt{${ab}^2 + ${ac}^2} = ${c}\text{ cm}$.`,
          t`$\triangle HBA$ đồng dạng với $\triangle ABC$ nên $\frac{AH}{AC} = \frac{AB}{BC}$.`,
          t`$AH = \frac{AB \cdot AC}{BC} = \frac{${ab} \cdot ${ac}}{${c}} = ${h}\text{ cm}$.`
        ],
        key: c,
        hint: "Tính $BC$ trước, rồi tính diện tích tam giác theo hai cách.",
        w: [
          [c, "Đó là độ dài cạnh huyền $BC$."],
          [c / 2, "Đó là độ dài đường trung tuyến ứng với cạnh huyền, không phải đường cao."],
          [(ab * ac) / (2 * c), "Bạn đã chia đôi thừa. Hai lần diện tích bằng $AB \\cdot AC$ và cũng bằng $AH \\cdot BC$."]
        ]
      };
    }
  ],

  // ==================== LỚP 9 ====================
  "g9-c1": [
    () => {
      const [x, y] = until(() => [R(2, 15), R(1, 12)] as const, ([p, q]) => p !== q);
      return {
        p: t`Giải hệ phương trình $\begin{cases} x + y = ${x + y} \\ x - y = ${x - y} \end{cases}$. Tìm $x$.`,
        a: x,
        show: `$x = ${x}$ (và $y = ${y}$)`,
        s: [t`Cộng vế với vế hai phương trình: $2x = ${2 * x}$.`, t`Suy ra $x = ${x}$, thay lại được $y = ${y}$.`],
        key: 2 * x,
        hint: "Cộng hai phương trình thì $y$ bị triệt tiêu.",
        w: [
          [y, "Đó là giá trị của $y$."],
          [2 * x, "Bạn quên chia cho 2."],
          [-x, "Kiểm tra lại dấu bằng cách thay ngược vào hệ."]
        ]
      };
    },
    () => {
      const [x, y] = two(1, 9);
      return {
        p: t`Giải hệ phương trình $\begin{cases} x + y = ${x + y} \\ 2x - y = ${2 * x - y} \end{cases}$. Tìm $x$.`,
        a: x,
        show: `$x = ${x}$ (và $y = ${y}$)`,
        s: [t`Cộng vế với vế hai phương trình: $3x = ${3 * x}$.`, t`Suy ra $x = ${x}$, thay lại được $y = ${y}$.`],
        key: 3 * x,
        hint: "Hệ số của $y$ ở hai phương trình đối nhau, hãy cộng vế với vế.",
        w: [
          [y, "Đó là giá trị của $y$."],
          [3 * x, "Bạn quên chia cho 3."],
          [x - 2 * y, "Hệ số của $y$ đối nhau nên phải cộng hai phương trình, không phải trừ."]
        ]
      };
    },
    () => {
      const [x, y, a, b, c, d] = until(
        () => [nonZero(-5, 8), nonZero(-5, 8), R(2, 5), R(2, 6), R(2, 5), R(2, 6)] as const,
        ([p, q, a1, b1, c1, d1]) => p !== q && a1 !== c1 && a1 * d1 + b1 * c1 !== 0 && a1 * d1 !== b1 * c1
      );
      const [e, f] = [a * x + b * y, c * x - d * y];
      const det = a * d + b * c;
      return {
        p: t`Giải hệ phương trình $\begin{cases} ${a}x + ${b}y = ${e} \\ ${c}x - ${d}y = ${f} \end{cases}$. Tìm $y$.`,
        a: y,
        show: `$y = ${y}$ (và $x = ${x}$)`,
        s: [
          t`Nhân phương trình thứ nhất với $${c}$, phương trình thứ hai với $${a}$: $\begin{cases} ${a * c}x + ${b * c}y = ${c * e} \\ ${a * c}x - ${a * d}y = ${a * f} \end{cases}$.`,
          t`Trừ vế với vế: $${det}y = ${c * e - a * f}$, suy ra $y = ${y}$.`,
          t`Thay lại được $x = ${x}$.`
        ],
        key: det,
        hint: "Nhân hai phương trình với số thích hợp để hệ số của $x$ bằng nhau rồi trừ vế với vế.",
        w: [
          [x, "Đó là giá trị của $x$."],
          [-y, "Kiểm tra lại dấu khi trừ vế với vế."],
          [(c * e - a * f) / (b * c - a * d), "Khi trừ hai phương trình, $-(-dy)$ phải thành $+dy$."]
        ]
      };
    },
    () => {
      const [x, y] = until(() => [R(15, 90), R(15, 90)] as const, ([p, q]) => p !== q);
      const [p1, p2] = until(() => [R(5, 12) * 10, R(2, 6) * 10] as const, ([p, q]) => p > q);
      return {
        p: t`Một buổi biểu diễn bán được $${x + y}$ vé gồm hai loại: vé người lớn giá $${p1}$ nghìn đồng và vé trẻ em giá $${p2}$ nghìn đồng. Tổng số tiền thu được là $${x * p1 + y * p2}$ nghìn đồng. Hỏi có bao nhiêu vé người lớn?`,
        a: x,
        show: t`$${x}$ vé`,
        s: [
          t`Gọi số vé người lớn là $x$, số vé trẻ em là $y$ ($x, y \in \mathbb{N}$).`,
          t`Ta có hệ $\begin{cases} x + y = ${x + y} \\ ${p1}x + ${p2}y = ${x * p1 + y * p2} \end{cases}$.`,
          t`Thế $y = ${x + y} - x$: $${p1 - p2}x = ${(p1 - p2) * x}$, suy ra $x = ${x}$ và $y = ${y}$.`
        ],
        key: (p1 - p2) * x,
        hint: "Đặt hai ẩn là số vé mỗi loại; một phương trình về số vé, một phương trình về số tiền.",
        w: [
          [y, "Đó là số vé trẻ em."],
          [(x + y) / 2, "Hai loại vé không nhất thiết bằng nhau. Hãy dùng cả tổng số tiền."],
          [(x * p1 + y * p2) / p1, "Bạn đã coi tất cả đều là vé người lớn."]
        ]
      };
    }
  ],

  "g9-c2": [
    () => {
      const [a, r] = [R(2, 7), nonZero(-8, 9)];
      return {
        p: t`Biểu thức $\sqrt{${a}x ${plus(-a * r)}}$ xác định khi $x \ge m$. Tìm $m$.`,
        a: r,
        show: `$m = ${r}$`,
        s: [t`Điều kiện: $${a}x ${plus(-a * r)} \ge 0$.`, t`$${a}x \ge ${a * r}$ nên $x \ge ${r}$. Vậy $m = ${r}$.`],
        key: a * r,
        hint: "Biểu thức dưới dấu căn phải không âm.",
        w: [
          [-r, "Bạn quên đổi dấu khi chuyển vế."],
          [a * r, `Bạn quên chia cho ${a}.`],
          [0, "Biểu thức dưới căn không âm, chứ không phải $x$ không âm."]
        ]
      };
    },
    () => {
      const [a, b] = two(2, 9);
      return {
        p: t`Tính giá trị biểu thức $K = \frac{\sqrt{${a * a * 2}} + \sqrt{${b * b * 2}}}{\sqrt{2}}$.`,
        a: a + b,
        s: [t`$\sqrt{${a * a * 2}} = ${a}\sqrt{2}$ và $\sqrt{${b * b * 2}} = ${b}\sqrt{2}$.`, t`$K = \frac{(${a} + ${b})\sqrt{2}}{\sqrt{2}} = ${a + b}$.`],
        key: t`${a}\sqrt{2}`,
        hint: "Đưa thừa số ra ngoài dấu căn hoặc chia từng căn cho $\\sqrt{2}$.",
        w: [
          [a * a + b * b, "Bạn mới chia cho 2 dưới dấu căn mà chưa khai căn."],
          [a * b, "Hai căn được cộng với nhau, không phải nhân."],
          [2 * (a + b), "Bạn chưa chia hết cho $\\sqrt{2}$."]
        ]
      };
    },
    () => {
      const [a, n] = until(() => [R(2, 6), R(5, 60)] as const, ([p, q]) => q > p * p && !Number.isInteger(Math.sqrt(q)));
      return {
        p: t`Rút gọn biểu thức $P = \sqrt{(${a} - \sqrt{${n}})^2} - \sqrt{${n}}$.`,
        a: -a,
        s: [
          t`$\sqrt{(${a} - \sqrt{${n}})^2} = |${a} - \sqrt{${n}}|$.`,
          t`Vì $${a} = \sqrt{${a * a}} < \sqrt{${n}}$ nên $|${a} - \sqrt{${n}}| = \sqrt{${n}} - ${a}$.`,
          t`$P = \sqrt{${n}} - ${a} - \sqrt{${n}} = ${-a}$.`
        ],
        key: t`\sqrt{${n}} - ${a}`,
        hint: "Nhớ $\\sqrt{A^2} = |A|$, rồi so sánh để bỏ dấu giá trị tuyệt đối.",
        w: [
          [a, `Vì $${a} < \\sqrt{${n}}$ nên $|${a} - \\sqrt{${n}}| = \\sqrt{${n}} - ${a}$. Bạn đã bỏ dấu giá trị tuyệt đối sai.`],
          [0, `Sau khi khử $\\sqrt{${n}}$ vẫn còn lại $-${a}$.`],
          [a - n, "$\\sqrt{A^2} = |A|$, không làm mất dấu căn bên trong."]
        ]
      };
    },
    () => {
      const [a, b] = until(() => [R(1, 5), R(4, 12)] as const, ([p, q]) => q >= p + 2);
      const [lo, hi] = [a * a, b * b];
      return {
        p: t`Tính $S = \frac{1}{\sqrt{${lo}} + \sqrt{${lo + 1}}} + \frac{1}{\sqrt{${lo + 1}} + \sqrt{${lo + 2}}} + \dots + \frac{1}{\sqrt{${hi - 1}} + \sqrt{${hi}}}$.`,
        a: b - a,
        s: [
          t`Trục căn thức: $\frac{1}{\sqrt{n} + \sqrt{n + 1}} = \sqrt{n + 1} - \sqrt{n}$.`,
          t`$S = (\sqrt{${lo + 1}} - \sqrt{${lo}}) + (\sqrt{${lo + 2}} - \sqrt{${lo + 1}}) + \dots + (\sqrt{${hi}} - \sqrt{${hi - 1}})$.`,
          t`Các số hạng triệt tiêu, còn $S = \sqrt{${hi}} - \sqrt{${lo}} = ${b} - ${a} = ${b - a}$.`
        ],
        key: t`\sqrt{${hi}} - \sqrt{${lo}}`,
        hint: "Trục căn thức ở mẫu của từng phân số, các số hạng sẽ triệt tiêu lẫn nhau.",
        w: [
          [b, `Bạn quên trừ số hạng đầu $\\sqrt{${lo}} = ${a}$.`],
          [a + b, "Hai đầu còn lại phải trừ nhau, không phải cộng."],
          [hi - lo, "Đó là số lượng phân số trong tổng."]
        ]
      };
    }
  ],

  "g9-c3": [
    () => {
      const [a, b, c] = [R(1, 4), nonZero(-9, 9), nonZero(-6, 6)];
      const dl = b * b - 4 * a * c;
      return {
        p: t`Tính biệt thức $\Delta$ của phương trình $${co(a)}x^2 ${plusCo(b)}x ${plus(c)} = 0$.`,
        a: dl,
        show: t`$\Delta = ${dl}$`,
        s: [t`Hệ số: $a = ${a}$, $b = ${b}$, $c = ${c}$.`, t`$\Delta = b^2 - 4ac = ${par(b)}^2 - 4 \cdot ${a} \cdot ${par(c)} = ${dl}$.`],
        key: b * b,
        hint: "Biệt thức: $\\Delta = b^2 - 4ac$. Chú ý dấu của các hệ số.",
        w: [
          [b * b + 4 * a * c, "Bạn bị nhầm dấu ở số hạng $4ac$."],
          [b * b - a * c, "Bạn quên nhân 4 ở số hạng $4ac$."],
          [-b * b - 4 * a * c, "$b^2$ luôn không âm, kể cả khi $b$ âm."]
        ]
      };
    },
    () => {
      const [x1, x2] = until(() => two(-5, 9), ([p, q]) => p + q !== 0 && p * q !== 0 && p < q);
      const [s, p] = [x1 + x2, x1 * x2];
      return {
        p: t`Phương trình $x^2 ${plusCo(-s)}x ${plus(p)} = 0$ có hai nghiệm $x_1, x_2$. Dùng định lý Vi-ét tính $x_1 + x_2$.`,
        a: s,
        s: [t`$\Delta = ${par(-s)}^2 - 4 \cdot ${par(p)} = ${s * s - 4 * p} > 0$ nên phương trình có hai nghiệm.`, t`Theo định lý Vi-ét: $x_1 + x_2 = -\frac{b}{a} = ${s}$.`],
        key: t`-b/a`,
        hint: "Vi-ét: tổng hai nghiệm bằng $-\\frac{b}{a}$, tích hai nghiệm bằng $\\frac{c}{a}$.",
        w: [
          [-s, "Tổng hai nghiệm là $-\\frac{b}{a}$. Bạn quên dấu trừ."],
          [p, "Đó là tích hai nghiệm."],
          [-p, "Đề hỏi tổng hai nghiệm, không phải tích."]
        ]
      };
    },
    () => {
      const [x1, x2] = until(() => two(-4, 9), ([p, q]) => p + q !== 0 && p * q !== 0 && p < q);
      const [s, p] = [x1 + x2, x1 * x2];
      return {
        p: t`Gọi $x_1, x_2$ là hai nghiệm của phương trình $x^2 ${plusCo(-s)}x ${plus(p)} = 0$. Không giải phương trình, tính $x_1^2 + x_2^2$.`,
        a: s * s - 2 * p,
        s: [t`Theo định lý Vi-ét: $x_1 + x_2 = ${s}$ và $x_1 x_2 = ${p}$.`, t`$x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1 x_2 = ${par(s)}^2 - 2 \cdot ${par(p)} = ${s * s - 2 * p}$.`],
        key: s * s,
        hint: "Biến đổi về tổng và tích hai nghiệm.",
        w: [
          [s * s, "Bạn quên trừ $2x_1 x_2$."],
          [s * s + 2 * p, "Phải trừ $2x_1 x_2$, không phải cộng."],
          [s * s - p, "Phải trừ hai lần tích, bạn mới trừ một lần."]
        ]
      };
    },
    () => {
      const [x1, x2] = until(() => two(-3, 10), ([p, q]) => p > q && p + q > 0 && p * q !== 0);
      const [s, d] = [x1 + x2, x1 - x2];
      const m = x1 * x2;
      return {
        p: t`Tìm $m$ để phương trình $x^2 - ${co(s)}x + m = 0$ có hai nghiệm $x_1, x_2$ thỏa mãn $x_1 - x_2 = ${d}$.`,
        a: m,
        show: `$m = ${m}$`,
        s: [
          t`Theo định lý Vi-ét: $x_1 + x_2 = ${s}$ và $x_1 x_2 = m$.`,
          t`Kết hợp $x_1 - x_2 = ${d}$, giải hệ được $x_1 = ${x1}$, $x_2 = ${x2}$.`,
          t`$m = x_1 x_2 = ${x1} \cdot ${par(x2)} = ${m}$. Khi đó $\Delta = ${s * s - 4 * m} > 0$ nên thỏa mãn.`
        ],
        key: x1,
        hint: "Từ tổng (Vi-ét) và hiệu đã cho, tìm hai nghiệm rồi tính tích.",
        w: [
          [s * s - d * d, "Bạn quên chia cho 4: $(x_1 + x_2)^2 - (x_1 - x_2)^2 = 4x_1 x_2$."],
          [-m, "Tích hai nghiệm bằng $m$, không phải $-m$."],
          [x1, "Đó là nghiệm $x_1$, đề hỏi $m$."]
        ]
      };
    }
  ],

  "g9-c4": [
    () => {
      const [num, bc] = [pick([6, 8]), R(1, 8) * 5];
      const ans = (num * bc) / 10;
      const other = ((14 - num) * bc) / 10;
      return {
        p: t`Tam giác $ABC$ vuông tại $A$ có $BC = ${bc}\text{ cm}$ và $\sin B = ${vn(num / 10)}$. Tính $AC$ (cm).`,
        a: ans,
        unit: CM,
        s: [t`$\sin B = \frac{AC}{BC}$ (cạnh đối chia cạnh huyền).`, t`$AC = BC \cdot \sin B = ${bc} \cdot ${vn(num / 10)} = ${ans}\text{ cm}$.`],
        key: t`BC \cdot \sin B`,
        hint: "Sin của góc nhọn bằng cạnh đối chia cạnh huyền.",
        w: [
          [other, "Đó là độ dài $AB$, tức cạnh kề góc $B$. Sin dùng cạnh đối."],
          [bc, "Đó là cạnh huyền."],
          [(bc * 10) / num, "Phải nhân cạnh huyền với sin, không phải chia."]
        ]
      };
    },
    () => {
      const L = R(3, 20) * 2;
      const steep = Math.random() < 0.5;
      return {
        p: steep
          ? t`Một cái thang dài $${L}\text{ m}$ dựa vào tường, tạo với mặt đất góc $60^\circ$. Tính khoảng cách từ chân thang đến tường (m).`
          : t`Một con dốc thẳng dài $${L}\text{ m}$, nghiêng so với phương ngang góc $30^\circ$. Tính độ cao của đỉnh dốc so với chân dốc (m).`,
        a: L / 2,
        unit: M,
        s: steep
          ? [t`Khoảng cách cần tìm là cạnh kề góc $60^\circ$, thang là cạnh huyền.`, t`$${L} \cdot \cos 60^\circ = ${L} \cdot \frac{1}{2} = ${L / 2}\text{ m}$.`]
          : [t`Độ cao là cạnh đối góc $30^\circ$, con dốc là cạnh huyền.`, t`$${L} \cdot \sin 30^\circ = ${L} \cdot \frac{1}{2} = ${L / 2}\text{ m}$.`],
        key: steep ? "cos 60" : "sin 30",
        hint: "Xác định cạnh huyền và cạnh cần tìm là cạnh đối hay cạnh kề của góc đã cho.",
        w: [
          [L * 2, "Cạnh góc vuông phải ngắn hơn cạnh huyền. Phải nhân, không phải chia."],
          [L, "Cạnh góc vuông không thể bằng cạnh huyền."],
          [L / 2 + 1, "Kiểm tra lại phép tính: $\\sin 30^\\circ = \\cos 60^\\circ = \\frac{1}{2}$."]
        ]
      };
    },
    () => {
      const tan10 = pick([5, 6, 8, 12, 15]);
      const d = R(2, 12) * 5;
      const eye = R(1, 2);
      const up = (d * tan10) / 10;
      if (!Number.isInteger(up)) return MATH_TEMPLATES["g9-c4"][2]();
      return {
        p: t`Một người đặt giác kế cao $${eye}\text{ m}$ tại vị trí cách chân tháp $${d}\text{ m}$ và nhìn thấy đỉnh tháp với góc nâng $\alpha$, biết $\tan \alpha = ${vn(tan10 / 10)}$. Tính chiều cao của tháp (m).`,
        a: up + eye,
        unit: M,
        s: [
          t`Phần tháp cao hơn giác kế: $${d} \cdot \tan \alpha = ${d} \cdot ${vn(tan10 / 10)} = ${up}\text{ m}$.`,
          t`Chiều cao tháp: $${up} + ${eye} = ${up + eye}\text{ m}$.`
        ],
        key: up,
        hint: "Tam giác vuông bắt đầu từ mắt giác kế, không phải từ mặt đất.",
        w: [
          [up, "Bạn quên cộng chiều cao của giác kế."],
          [up - eye, "Phải cộng, không phải trừ, chiều cao của giác kế."],
          [d + eye, "Phải nhân khoảng cách với $\\tan \\alpha$ trước."]
        ]
      };
    },
    () => {
      const COT = [
        [4, 1],
        [4, 2],
        [5, 1],
        [5, 2]
      ] as const;
      const [c1, c2] = pick(COT);
      const h = R(4, 40);
      const m = h * (c1 - c2);
      return {
        p: t`Từ điểm $C$ trên mặt đất, người ta nhìn đỉnh $A$ của tòa nhà $AB$ (thẳng đứng, $B$ là chân) với góc nâng $\alpha$ có $\tan \alpha = ${vn(1 / c1)}$. Đi thẳng về phía tòa nhà $${m}\text{ m}$ đến điểm $D$ thì góc nâng là $\beta$ có $\tan \beta = ${vn(1 / c2)}$. Tính chiều cao $AB$ (m).`,
        a: h,
        unit: M,
        s: [
          t`Gọi $AB = h$. Ta có $BC = \frac{h}{\tan \alpha} = ${co(c1)}h$ và $BD = \frac{h}{\tan \beta} = ${co(c2)}h$.`,
          t`$BC - BD = CD$ nên $${co(c1)}h - ${co(c2)}h = ${m}$.`,
          t`$${co(c1 - c2)}h = ${m}$, suy ra $h = ${h}\text{ m}$.`
        ],
        key: t`${co(c1)}h`,
        hint: "Biểu diễn hai khoảng cách đến chân tòa nhà theo chiều cao $h$.",
        w: [
          [m, "Đó là quãng đường $CD$, không phải chiều cao."],
          [c2 * h, "Đó là khoảng cách $BD$, không phải chiều cao."],
          [m / c1, `Bạn đã coi ${m} m là khoảng cách từ $C$ đến chân tòa nhà.`],
          [m / (c1 + c2), "Hai khoảng cách phải trừ nhau vì $D$ nằm giữa $C$ và $B$."]
        ]
      };
    }
  ],

  "g9-c5": [
    () => {
      const c = R(25, 85) * 2;
      return {
        p: t`Cho đường tròn $(O)$ có góc ở tâm $\widehat{AOB} = ${c}^\circ$. Điểm $C$ nằm trên cung lớn $AB$. Tính góc nội tiếp $\widehat{ACB}$.`,
        a: c / 2,
        unit: DEG,
        s: [t`Góc nội tiếp $\widehat{ACB}$ và góc ở tâm $\widehat{AOB}$ cùng chắn cung nhỏ $AB$.`, t`$\widehat{ACB} = \frac{1}{2}\widehat{AOB} = ${c / 2}^\circ$.`],
        key: c,
        hint: "Góc nội tiếp bằng nửa góc ở tâm cùng chắn một cung.",
        diagramId: "circle-inscribed",
        w: [
          [c, "Góc nội tiếp bằng một nửa, không bằng góc ở tâm cùng chắn cung đó."],
          [2 * c, "Góc ở tâm mới gấp đôi góc nội tiếp, không phải ngược lại."],
          [180 - c / 2, "Đó là góc nội tiếp khi $C$ nằm trên cung nhỏ $AB$."]
        ]
      };
    },
    () => {
      const x = until(() => R(50, 130), (v) => v !== 90);
      return {
        p: t`Tứ giác $ABCD$ nội tiếp đường tròn có $\widehat{B} = ${x}^\circ$. Tính $\widehat{D}$.`,
        a: 180 - x,
        unit: DEG,
        s: [t`Trong tứ giác nội tiếp, tổng hai góc đối bằng $180^\circ$.`, t`$\widehat{D} = 180^\circ - ${x}^\circ = ${180 - x}^\circ$.`],
        key: 180,
        hint: "Hai góc đối của tứ giác nội tiếp bù nhau.",
        w: [
          [x, "Hai góc đối bằng nhau là tính chất của hình bình hành. Ở tứ giác nội tiếp, chúng bù nhau."],
          [360 - x, "Tổng hai góc đối là $180^\\circ$; $360^\\circ$ là tổng cả bốn góc."],
          [x / 2, "Hai góc này không phải góc nội tiếp và góc ở tâm cùng chắn một cung."]
        ]
      };
    },
    () => {
      const [r, l, om] = rightTriangle();
      return {
        p: t`Từ điểm $M$ nằm ngoài đường tròn $(O; ${r}\text{ cm})$ với $OM = ${om}\text{ cm}$, kẻ tiếp tuyến $MA$ ($A$ là tiếp điểm). Tính $MA$ (cm).`,
        a: l,
        unit: CM,
        s: [
          t`Tiếp tuyến vuông góc với bán kính tại tiếp điểm nên $\triangle OAM$ vuông tại $A$.`,
          t`$MA^2 = OM^2 - OA^2 = ${om}^2 - ${r}^2 = ${l * l}$.`,
          t`$MA = ${l}\text{ cm}$.`
        ],
        key: l * l,
        hint: "Bán kính đi qua tiếp điểm vuông góc với tiếp tuyến, sau đó dùng định lý Pythagore.",
        w: [
          [om - r, "Đó là khoảng cách ngắn nhất từ $M$ đến đường tròn, không phải độ dài tiếp tuyến."],
          [l * l, "Đó là $MA^2$. Bạn quên lấy căn bậc hai."],
          [om + r, "$MA$ là cạnh góc vuông nên phải ngắn hơn $OM$."]
        ]
      };
    },
    () => {
      const x = until(() => R(15, 65) * 2, (v) => v !== 60);
      return {
        p: t`Từ điểm $M$ nằm ngoài đường tròn $(O)$ kẻ hai tiếp tuyến $MA$, $MB$ ($A, B$ là tiếp điểm) với $\widehat{AMB} = ${x}^\circ$. Điểm $C$ nằm trên cung lớn $AB$. Tính $\widehat{ACB}$.`,
        a: (180 - x) / 2,
        unit: DEG,
        s: [
          t`$MA \perp OA$, $MB \perp OB$ nên tứ giác $OAMB$ có $\widehat{OAM} + \widehat{OBM} = 180^\circ$.`,
          t`Suy ra góc ở tâm $\widehat{AOB} = 180^\circ - ${x}^\circ = ${180 - x}^\circ$.`,
          t`Góc nội tiếp $\widehat{ACB} = \frac{1}{2}\widehat{AOB} = ${(180 - x) / 2}^\circ$.`
        ],
        key: 180 - x,
        hint: "Tính góc ở tâm $AOB$ trong tứ giác $OAMB$ trước.",
        w: [
          [180 - x, "Đó là góc ở tâm $AOB$. Góc nội tiếp bằng một nửa."],
          [x / 2, "Góc $AMB$ không phải góc ở tâm nên không chia đôi trực tiếp."],
          [x, "Góc $ACB$ không bằng góc tạo bởi hai tiếp tuyến."]
        ]
      };
    }
  ]
};
