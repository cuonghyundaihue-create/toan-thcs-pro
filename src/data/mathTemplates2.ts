import { CM, co, DEG, gcd, lcm, M, M2, nonZero, pick, plus, plusCo, R, rightTriangle, t, two, until, vn, type Level } from "./templateKit";

/**
 * Dạng thứ hai của mỗi mức, cùng thứ tự với `mathTemplates.ts`.
 * Lời giải độc lập của từng dạng nằm trong `tests/templates2.test.ts`.
 */
const CM2 = t`\text{ cm}^2`;

export const MATH_TEMPLATES_2: Record<string, [Level, Level, Level, Level]> = {
  // ==================== LỚP 6 ====================
  "g6-c1": [
    () => {
      const b = R(4, 12);
      // Thương lớn hơn số dư, để hai số không bao giờ trùng nhau.
      const [q, r] = [R(b, 25), R(1, b - 1)];
      return {
        p: t`Tìm số dư trong phép chia $${b * q + r}$ cho $${b}$.`,
        a: r,
        s: [t`$${b * q + r} : ${b}$ được thương là $${q}$, vì $${b} \cdot ${q} = ${b * q}$.`, t`Số dư: $${b * q + r} - ${b * q} = ${r}$.`],
        key: b * q,
        hint: "Tìm bội lớn nhất của số chia mà không vượt quá số bị chia, rồi lấy hiệu.",
        w: [[q, "Đó là thương. Đề hỏi số dư."], [b - r, "Đó là số cần thêm vào để chia hết, không phải số dư."]]
      };
    },
    () => {
      const [k, x, a] = [R(3, 9), R(5, 30), R(3, 20)];
      return {
        p: t`Tìm số tự nhiên $x$ biết $(x + ${a}) \cdot ${k} = ${(x + a) * k}$.`,
        a: x,
        s: [t`$x + ${a} = ${(x + a) * k} : ${k} = ${x + a}$.`, t`$x = ${x + a} - ${a} = ${x}$.`],
        key: x + a,
        hint: "Coi cả ngoặc là một thừa số chưa biết, tìm nó trước.",
        w: [[x + a, t`Đó là giá trị của cả ngoặc. Còn phải trừ $${a}$.`], [x + 2 * a, t`Tìm một số hạng thì lấy tổng trừ số hạng kia, không cộng.`]]
      };
    },
    () => {
      const [m, n] = until(() => two(2, 9), ([u, v]) => gcd(u, v) === 1);
      const k = R(4, 15);
      return {
        p: t`Cô giáo chia đều $${k * m}$ chiếc bút và $${k * n}$ quyển vở vào các phần quà sao cho số phần quà là nhiều nhất. Hỏi mỗi phần quà có bao nhiêu chiếc bút?`,
        a: m,
        show: t`$${m}$ chiếc bút`,
        s: [t`Số phần quà nhiều nhất là $\text{ƯCLN}(${k * m}, ${k * n}) = ${k}$.`, t`Mỗi phần có $${k * m} : ${k} = ${m}$ chiếc bút.`],
        key: k,
        hint: "Tìm số phần quà nhiều nhất trước, đó là một ước chung lớn nhất.",
        w: [[k, "Đó là số phần quà. Đề hỏi số bút trong mỗi phần."], [n, "Đó là số vở trong mỗi phần. Đề hỏi số bút."]]
      };
    },
    () => {
      const [a, b] = pick([[2, 3], [2, 5], [3, 4], [3, 5], [2, 7], [4, 5], [3, 7]] as const);
      const N = R(40, 200);
      const [x, y, z] = [a, b, a * b].map((d) => Math.floor(N / d));
      return {
        p: t`Trong các số tự nhiên từ $1$ đến $${N}$ có bao nhiêu số chia hết cho $${a}$ hoặc cho $${b}$?`,
        a: x + y - z,
        s: [
          t`Có $${x}$ số chia hết cho $${a}$ và $${y}$ số chia hết cho $${b}$.`,
          t`Có $${z}$ số chia hết cho cả hai, tức chia hết cho $${a * b}$. Các số này đã bị đếm hai lần.`,
          t`Vậy có $${x} + ${y} - ${z} = ${x + y - z}$ số.`
        ],
        key: z,
        hint: "Đếm riêng từng loại, rồi trừ đi những số bị đếm hai lần.",
        w: [[x + y, "Các số chia hết cho cả hai đã bị đếm hai lần, phải trừ bớt một lần."], [z, "Đó là các số chia hết cho cả hai số. Đề hỏi chia hết cho ít nhất một số."]]
      };
    }
  ],
  "g6-c2": [
    () => {
      const [a, b] = two(2, 18);
      return {
        p: t`Lúc sáng sớm nhiệt độ ở một vùng núi là $-${a}^\circ\text{C}$. Đến trưa nhiệt độ tăng thêm $${b}^\circ\text{C}$. Hỏi nhiệt độ buổi trưa là bao nhiêu độ C?`,
        a: b - a,
        show: t`$${b - a}^\circ\text{C}$`,
        s: [t`Nhiệt độ tăng nên ta cộng: $(-${a}) + ${b}$.`, t`$(-${a}) + ${b} = ${b - a}$, vậy buổi trưa là $${b - a}^\circ\text{C}$.`],
        key: t`(-${a}) + ${b}`,
        hint: "Tăng nhiệt độ là cộng thêm một số dương.",
        w: [[-a - b, "Nhiệt độ tăng thì cộng, bạn đã trừ."], [a - b, "Bạn đã nhầm dấu của kết quả."], [a + b, "Bạn đã bỏ quên dấu âm của nhiệt độ ban đầu."]]
      };
    },
    () => {
      const [a, b, c] = [R(3, 12), R(2, 9), R(3, 30)];
      return {
        p: t`Tính giá trị biểu thức $T = (-${a}) \cdot ${b} - ${c}$.`,
        a: -a * b - c,
        s: [t`Nhân trước: $(-${a}) \cdot ${b} = ${-a * b}$.`, t`$T = ${-a * b} - ${c} = ${-a * b - c}$.`],
        key: -a * b,
        hint: "Nhân trước, trừ sau. Số âm nhân số dương ra số âm.",
        w: [[a * b - c, "Số âm nhân số dương phải ra số âm."], [-a * b + c, t`Trước $${c}$ là dấu trừ, bạn đã cộng.`]]
      };
    },
    () => {
      const [a, b] = until(() => two(4, 20), ([u, v]) => v - u >= 2);
      const sum = Array.from({ length: a + b - 1 }, (_, i) => i - a + 1).reduce((x, y) => x + y, 0);
      return {
        p: t`Tính tổng tất cả các số nguyên $x$ thỏa mãn $-${a} < x < ${b}$.`,
        a: sum,
        s: [
          t`Các số nguyên đó là $${-a + 1}; ${-a + 2}; \dots; ${b - 1}$.`,
          t`Từng cặp số đối nhau từ $${-a + 1}$ đến $${a - 1}$ có tổng bằng $0$.`,
          t`Còn lại các số từ $${a}$ đến $${b - 1}$, tổng của chúng là $${sum}$.`
        ],
        key: a,
        hint: "Ghép các cặp số đối nhau, chúng có tổng bằng 0.",
        w: [[sum + b - a, t`Bạn đã tính cả hai đầu $-${a}$ và $${b}$. Dấu $<$ thì không lấy hai đầu.`], [0, "Khoảng này không cân xứng quanh số 0 nên vẫn còn các số chưa có số đối."]]
      };
    },
    () => {
      const [a, b] = [R(1, 9), R(2, 9)];
      const m = a + b;
      const ds = Array.from({ length: m }, (_, i) => i + 1).filter((d) => m % d === 0);
      const count = 2 * ds.length;
      return {
        p: t`Tính tổng tất cả các số nguyên $n$ để $n + ${a}$ chia hết cho $n - ${b}$.`,
        a: count * b,
        s: [
          t`$n + ${a} = (n - ${b}) + ${m}$ nên $n - ${b}$ phải là ước của $${m}$.`,
          t`$${m}$ có $${count}$ ước nguyên, gồm từng cặp đối nhau nên tổng các ước bằng $0$.`,
          t`Có $${count}$ số $n = ${b} + \text{ước}$, tổng của chúng là $${count} \cdot ${b} + 0 = ${count * b}$.`
        ],
        key: m,
        hint: "Tách tử thành bội của số chia cộng một số cố định.",
        w: [
          [ds.length * b + ds.reduce((x, y) => x + y, 0), "Bạn đã bỏ quên các ước âm."],
          [count, "Đó là số lượng giá trị của n. Đề hỏi tổng các giá trị."]
        ]
      };
    }
  ],
  "g6-c3": [
    () => {
      const x = until(() => R(11, 98), (v) => v % 10 !== 0);
      return {
        p: t`Viết số thập phân $${vn(x / 100)}$ dưới dạng phần trăm (chỉ nhập số).`,
        a: x,
        unit: t`\%`,
        s: [t`$${vn(x / 100)} = \frac{${x}}{100}$.`, t`$\frac{${x}}{100} = ${x}\%$.`],
        key: x,
        hint: "Nhân với 100 rồi viết thêm kí hiệu phần trăm.",
        w: [[x * 10, "Bạn đã nhân với 1000. Đổi ra phần trăm thì nhân với 100."], [Math.floor(x / 10), "Bạn đã nhân với 10. Đổi ra phần trăm thì nhân với 100."]]
      };
    },
    () => {
      const [m, n] = pick([[1, 3], [2, 3], [1, 4], [3, 4], [2, 5], [3, 5], [1, 5], [5, 6], [3, 8]] as const);
      const j = R(3, 20);
      return {
        p: t`Một tấm vải dài $${n * j}\text{ m}$. Người ta đã cắt đi $\frac{${m}}{${n}}$ tấm vải. Hỏi tấm vải còn lại dài bao nhiêu mét?`,
        a: (n - m) * j,
        unit: M,
        s: [t`Số mét đã cắt: $${n * j} \cdot \frac{${m}}{${n}} = ${m * j}\text{ m}$.`, t`Còn lại: $${n * j} - ${m * j} = ${(n - m) * j}\text{ m}$.`],
        key: m * j,
        hint: "Tính phần đã cắt, rồi lấy cả tấm trừ đi.",
        w: [[m * j, "Đó là phần đã cắt đi. Đề hỏi phần còn lại."], [j, t`Đó mới là $\frac{1}{${n}}$ tấm vải.`]]
      };
    },
    () => {
      const [x, y, z] = pick([[3, 6, 2], [4, 12, 3], [6, 12, 4], [10, 15, 6], [6, 30, 5], [12, 24, 8], [20, 30, 12], [5, 20, 4], [8, 24, 6], [15, 30, 10], [12, 36, 9], [9, 18, 6], [21, 28, 12]] as const);
      const [a, b] = Math.random() < 0.5 ? [x, y] : [y, x];
      const l = lcm(a, b);
      return {
        p: t`Vòi thứ nhất chảy một mình đầy bể trong $${a}$ giờ, vòi thứ hai chảy một mình đầy bể trong $${b}$ giờ. Hỏi hai vòi cùng chảy vào bể cạn thì sau bao nhiêu giờ bể đầy?`,
        a: z,
        show: t`$${z}$ giờ`,
        s: [
          t`Mỗi giờ hai vòi chảy được $\frac{1}{${a}} + \frac{1}{${b}} = \frac{${l / a + l / b}}{${l}} = \frac{1}{${z}}$ (bể).`,
          t`Vậy sau $1 : \frac{1}{${z}} = ${z}$ giờ thì bể đầy.`
        ],
        key: `1/${z}`,
        hint: "Tính xem mỗi giờ mỗi vòi chảy được bao nhiêu phần bể.",
        w: [[a + b, "Hai vòi cùng chảy phải nhanh hơn một vòi, không cộng thời gian."], [Math.abs(a - b), "Không trừ thời gian. Phải cộng phần bể chảy được trong một giờ."], [(a + b) / 2, "Không lấy trung bình thời gian. Phải cộng phần bể chảy được trong một giờ."]]
      };
    },
    () => {
      const [T, pc, [m, n]] = until(
        () => [R(4, 30) * 20, pick([20, 25, 40, 50, 60]), pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [2, 5]] as const)] as const,
        ([x, y, [u, v]]) => (x * (100 - y)) % (100 * v) === 0 && u > 0
      );
      const mid = (T * (100 - pc)) / 100;
      const left = (mid * (n - m)) / n;
      return {
        p: t`Bạn Lan tiêu $${pc}\%$ số tiền tiết kiệm để mua sách, sau đó tiêu $\frac{${m}}{${n}}$ số tiền còn lại để mua vở thì còn $${left}$ nghìn đồng. Hỏi lúc đầu Lan có bao nhiêu nghìn đồng?`,
        a: T,
        show: t`$${T}$ nghìn đồng`,
        s: [
          t`$${left}$ nghìn đồng ứng với $1 - \frac{${m}}{${n}} = \frac{${n - m}}{${n}}$ số tiền còn lại sau khi mua sách.`,
          t`Số tiền còn lại sau khi mua sách: $${left} : \frac{${n - m}}{${n}} = ${mid}$ nghìn đồng.`,
          t`Số tiền này ứng với $${100 - pc}\%$ số tiền lúc đầu, nên lúc đầu có $${mid} : ${100 - pc}\% = ${T}$ nghìn đồng.`
        ],
        key: mid,
        hint: "Tính ngược từ cuối: tìm số tiền trước khi mua vở, rồi trước khi mua sách.",
        w: [[mid, "Đó là số tiền sau khi mua sách. Còn phải tính ngược thêm một bước."], [T - mid, "Đó là số tiền mua sách. Đề hỏi số tiền lúc đầu."]]
      };
    }
  ],
  "g6-c4": [
    () => {
      const a = R(5, 25);
      return {
        p: t`Tính diện tích hình vuông có cạnh $${a}\text{ cm}$ ($\text{cm}^2$).`,
        a: a * a,
        unit: CM2,
        s: [t`Diện tích hình vuông bằng cạnh nhân cạnh.`, t`$S = ${a} \cdot ${a} = ${a * a}\text{ cm}^2$.`],
        key: t`${a} \cdot ${a}`,
        hint: "Diện tích hình vuông bằng cạnh nhân cạnh.",
        w: [[4 * a, "Đó là chu vi. Diện tích bằng cạnh nhân cạnh."], [2 * a, "Bình phương là nhân với chính nó, không phải nhân 2."]]
      };
    },
    () => {
      const [a, h] = [R(7, 20), R(5, 12)];
      return {
        p: t`Hình bình hành có một cạnh dài $${a}\text{ cm}$, chiều cao ứng với cạnh đó là $${h}\text{ cm}$. Tính diện tích hình bình hành ($\text{cm}^2$).`,
        a: a * h,
        unit: CM2,
        s: [t`Diện tích hình bình hành bằng cạnh nhân chiều cao tương ứng.`, t`$S = ${a} \cdot ${h} = ${a * h}\text{ cm}^2$.`],
        key: t`${a} \cdot ${h}`,
        hint: "Lấy cạnh nhân với chiều cao ứng với cạnh đó.",
        w: [[(a * h) / 2, "Chia 2 là công thức của hình tam giác."], [2 * (a + h), "Bạn đã tính theo kiểu chu vi. Diện tích phải nhân cạnh với chiều cao."]]
      };
    },
    () => {
      const [d1, half] = until(() => [R(5, 20), R(3, 12)] as const, ([u, v]) => u !== 2 * v);
      return {
        p: t`Hình thoi có diện tích $${d1 * half}\text{ cm}^2$ và một đường chéo dài $${d1}\text{ cm}$. Tính độ dài đường chéo còn lại (cm).`,
        a: 2 * half,
        unit: CM,
        s: [t`Diện tích hình thoi bằng nửa tích hai đường chéo, nên tích hai đường chéo là $2 \cdot ${d1 * half} = ${2 * d1 * half}$.`, t`Đường chéo còn lại: $${2 * d1 * half} : ${d1} = ${2 * half}\text{ cm}$.`],
        key: 2 * d1 * half,
        hint: "Từ công thức diện tích hình thoi, tính tích hai đường chéo trước.",
        w: [[half, "Bạn quên nhân đôi diện tích trước khi chia."], [4 * half, "Bạn đã nhân 2 hai lần."]]
      };
    },
    () => {
      const [a, b, w] = until(() => [R(8, 30), R(6, 24), R(1, 3)] as const, ([u, v]) => u > v);
      const S = (a + 2 * w) * (b + 2 * w) - a * b;
      return {
        p: t`Một bể bơi hình chữ nhật dài $${a}\text{ m}$, rộng $${b}\text{ m}$. Người ta lát một lối đi rộng $${w}\text{ m}$ bao quanh bên ngoài bể, tạo thành một hình chữ nhật lớn. Tính diện tích lối đi ($\text{m}^2$).`,
        a: S,
        unit: M2,
        s: [
          t`Hình chữ nhật lớn có kích thước $${a + 2 * w}\text{ m}$ và $${b + 2 * w}\text{ m}$, diện tích $${(a + 2 * w) * (b + 2 * w)}\text{ m}^2$.`,
          t`Diện tích bể: $${a} \cdot ${b} = ${a * b}\text{ m}^2$.`,
          t`Diện tích lối đi: $${(a + 2 * w) * (b + 2 * w)} - ${a * b} = ${S}\text{ m}^2$.`
        ],
        key: (a + 2 * w) * (b + 2 * w),
        hint: "Lối đi có ở cả hai phía nên mỗi kích thước tăng thêm hai lần chiều rộng lối đi.",
        w: [
          [(a + w) * (b + w) - a * b, "Lối đi có ở cả hai phía, mỗi kích thước phải cộng hai lần chiều rộng lối đi."],
          [2 * (a + b) * w, "Bạn đã bỏ quên bốn góc của lối đi."]
        ]
      };
    }
  ],
  "g6-c5": [
    () => {
      const [a, b, c] = [R(3, 12), R(3, 12), R(2, 10)];
      return {
        p: t`Kết quả kiểm tra của một lớp: $${a}$ bạn được $7$ điểm, $${b}$ bạn được $8$ điểm, $${c}$ bạn được $9$ điểm. Hỏi có bao nhiêu bạn được từ $8$ điểm trở lên?`,
        a: b + c,
        show: t`$${b + c}$ bạn`,
        s: [t`Từ $8$ điểm trở lên gồm các bạn được $8$ điểm và $9$ điểm.`, t`Số bạn là $${b} + ${c} = ${b + c}$.`],
        key: t`${b} + ${c}`,
        hint: "“Từ 8 điểm trở lên” có tính cả 8 điểm.",
        w: [[c, "“Từ 8 điểm trở lên” phải tính cả các bạn được 8 điểm."], [b, "Bạn đã bỏ quên các bạn được 9 điểm."], [a + b + c, "Các bạn được 7 điểm không tính."]]
      };
    },
    () => {
      const n = pick([20, 25, 50, 100]);
      const k = until(() => R(2, n / 2), (v) => 2 * v !== n);
      const pc = (k * 100) / n;
      return {
        p: t`Gieo một con xúc xắc $${n}$ lần, có $${k}$ lần xuất hiện mặt sáu chấm. Tính xác suất thực nghiệm của sự kiện “không xuất hiện mặt sáu chấm” (theo $\%$).`,
        a: 100 - pc,
        unit: t`\%`,
        s: [t`Số lần không xuất hiện mặt sáu chấm: $${n} - ${k} = ${n - k}$.`, t`Xác suất thực nghiệm: $\frac{${n - k}}{${n}} \cdot 100\% = ${100 - pc}\%$.`],
        key: n - k,
        hint: "Đếm số lần sự kiện cần tìm xảy ra, rồi chia cho tổng số lần gieo.",
        w: [[pc, "Đó là xác suất thực nghiệm xuất hiện mặt sáu chấm. Đề hỏi sự kiện không xuất hiện."], [n - k, "Đó là số lần. Còn phải chia cho tổng số lần gieo."]]
      };
    },
    () => {
      const [m, x] = until(() => [R(6, 9), Array.from({ length: 4 }, () => R(5, 10))] as const, ([u, v]) => {
        const e = 5 * u - v.reduce((p, q) => p + q, 0);
        return e >= 4 && e <= 10 && e !== u;
      });
      const sum = x.reduce((p, q) => p + q, 0);
      return {
        p: t`Điểm bốn bài kiểm tra đầu của Nam là $${x.join("; ")}$. Điểm trung bình của cả năm bài là $${m}$. Hỏi bài thứ năm Nam được bao nhiêu điểm?`,
        a: 5 * m - sum,
        show: t`$${5 * m - sum}$ điểm`,
        s: [t`Tổng điểm năm bài: $5 \cdot ${m} = ${5 * m}$.`, t`Tổng điểm bốn bài đầu: $${sum}$.`, t`Bài thứ năm: $${5 * m} - ${sum} = ${5 * m - sum}$ điểm.`],
        key: 5 * m,
        hint: "Từ điểm trung bình tính ngược ra tổng điểm năm bài.",
        w: [[m, "Điểm trung bình không phải điểm của bài thứ năm."], [Math.abs(4 * m - sum), "Trung bình tính trên năm bài nên phải nhân với 5."]]
      };
    },
    () => {
      const [u, v] = two(1, 5);
      const [z, k] = [R(38, 48), R(2, 6)];
      return {
        p: t`Cân nặng trung bình của các bạn nam trong lớp là $${z + u}\text{ kg}$, của các bạn nữ là $${z - v}\text{ kg}$, của cả lớp là $${z}\text{ kg}$. Lớp có $${(u + v) * k}$ học sinh. Hỏi lớp có bao nhiêu bạn nam?`,
        a: v * k,
        show: t`$${v * k}$ bạn nam`,
        s: [
          t`Mỗi bạn nam hơn mức trung bình $${u}\text{ kg}$, mỗi bạn nữ kém mức trung bình $${v}\text{ kg}$; phần hơn và phần kém bằng nhau.`,
          t`Nên $${u} \cdot \text{số nam} = ${v} \cdot \text{số nữ}$, tức số nam : số nữ $= ${v} : ${u}$.`,
          t`Số nam là $${(u + v) * k} : (${v} + ${u}) \cdot ${v} = ${v * k}$ bạn.`
        ],
        key: k,
        hint: "Tổng phần nặng hơn mức trung bình phải bằng tổng phần nhẹ hơn.",
        w: [[u * k, "Đó là số bạn nữ. Nhóm lệch xa mức trung bình hơn thì có ít bạn hơn."], [((u + v) * k) / 2, "Nếu số nam bằng số nữ thì mức trung bình cả lớp phải nằm chính giữa."]]
      };
    }
  ],
  // ==================== LỚP 7 ====================
  "g7-c1": [
    () => {
      const [a, b] = until(() => two(2, 40), ([u, v]) => u < v);
      return {
        p: t`Tính $|${a} - ${b}|$.`,
        a: b - a,
        s: [t`$${a} - ${b} = ${a - b}$.`, t`Giá trị tuyệt đối của số âm là số đối của nó: $|${a - b}| = ${b - a}$.`],
        key: a - b,
        hint: "Tính trong dấu giá trị tuyệt đối trước. Kết quả luôn không âm.",
        w: [[a - b, "Giá trị tuyệt đối luôn không âm."], [a + b, "Bên trong là phép trừ, bạn đã cộng."]]
      };
    },
    () => {
      const [b, m, n] = [pick([2, 3, 5, 7, 10]), R(3, 9), R(2, 8)];
      const k = R(1, m + n - 2);
      return {
        p: t`Viết $${b}^{${m}} \cdot ${b}^{${n}} : ${b}^{${k}}$ dưới dạng $${b}^x$. Tìm $x$.`,
        a: m + n - k,
        show: t`$x = ${m + n - k}$`,
        s: [t`Nhân hai lũy thừa cùng cơ số thì cộng số mũ: $${m} + ${n} = ${m + n}$.`, t`Chia hai lũy thừa cùng cơ số thì trừ số mũ: $${m + n} - ${k} = ${m + n - k}$.`],
        key: m + n,
        hint: "Cùng cơ số: nhân thì cộng số mũ, chia thì trừ số mũ.",
        w: [[m * n - k, "Nhân hai lũy thừa cùng cơ số thì cộng số mũ, không nhân số mũ."], [m + n + k, "Chia hai lũy thừa cùng cơ số thì trừ số mũ."]]
      };
    },
    () => {
      const [b, max] = pick([[2, 10], [3, 7], [5, 5], [10, 6]] as const);
      const e = R(3, max);
      const a = R(1, e - 1);
      return {
        p: t`Tìm số tự nhiên $x$ biết $${b}^{x + ${a}} = ${b ** e}$.`,
        a: e - a,
        show: t`$x = ${e - a}$`,
        s: [t`$${b ** e} = ${b}^{${e}}$.`, t`Hai lũy thừa cùng cơ số bằng nhau nên $x + ${a} = ${e}$, suy ra $x = ${e - a}$.`],
        key: e,
        hint: "Viết vế phải thành lũy thừa cùng cơ số với vế trái.",
        w: [[e, t`Đó là cả số mũ $x + ${a}$. Còn phải trừ $${a}$.`], [e + a, "Chuyển số hạng sang vế kia thì phải đổi dấu."]]
      };
    },
    () => {
      const [a, b] = until(() => two(1, 60), ([u, v]) => u < v);
      return {
        p: t`Tìm giá trị nhỏ nhất của biểu thức $A = |x - ${a}| + |x - ${b}|$.`,
        a: b - a,
        s: [
          t`$|x - ${b}| = |${b} - x|$ nên $A = |x - ${a}| + |${b} - x| \ge |x - ${a} + ${b} - x|$.`,
          t`Suy ra $A \ge |${b} - ${a}| = ${b - a}$.`,
          t`Dấu bằng xảy ra khi $${a} \le x \le ${b}$, nên giá trị nhỏ nhất là $${b - a}$.`
        ],
        key: t`${b} - ${a}`,
        hint: "Dùng |u| + |v| ≥ |u + v|, chọn dấu sao cho x bị triệt tiêu.",
        w: [[0, "Hai giá trị tuyệt đối không thể cùng bằng 0 với cùng một x."], [a + b, t`Tại $x = 0$ biểu thức bằng $${a + b}$ nhưng đây chưa phải giá trị nhỏ nhất.`]]
      };
    }
  ],
  "g7-c2": [
    () => {
      const [k, x] = until(() => two(2, 12), ([u]) => u > 1);
      return {
        p: t`Biết $y$ tỉ lệ thuận với $x$ và khi $x = ${x}$ thì $y = ${k * x}$. Tìm hệ số tỉ lệ $k$ của $y$ đối với $x$.`,
        a: k,
        show: t`$k = ${k}$`,
        s: [t`$y = kx$ nên $k = \frac{y}{x}$.`, t`$k = \frac{${k * x}}{${x}} = ${k}$.`],
        key: t`\frac{${k * x}}{${x}}`,
        hint: "Tỉ lệ thuận nghĩa là y = kx.",
        w: [[k * x * x, "Tích x · y không đổi là của tỉ lệ nghịch. Tỉ lệ thuận thì lấy y chia x."], [k * x - x, "Hệ số tỉ lệ là thương của y và x, không phải hiệu."]]
      };
    },
    () => {
      const [x1, y1, x2] = until(() => [R(2, 12), R(2, 20), R(2, 15)] as const, ([u, v, w]) => u !== w && (u * v) % w === 0);
      return {
        p: t`Biết $y$ tỉ lệ nghịch với $x$ và khi $x = ${x1}$ thì $y = ${y1}$. Tính $y$ khi $x = ${x2}$.`,
        a: (x1 * y1) / x2,
        s: [t`Tỉ lệ nghịch nên $x \cdot y$ không đổi: $x \cdot y = ${x1} \cdot ${y1} = ${x1 * y1}$.`, t`Khi $x = ${x2}$ thì $y = \frac{${x1 * y1}}{${x2}} = ${(x1 * y1) / x2}$.`],
        key: x1 * y1,
        hint: "Tỉ lệ nghịch thì tích x · y không đổi.",
        w: [[x1 * y1, "Đó là hệ số tỉ lệ. Còn phải chia cho giá trị mới của x."], [(y1 * x2) / x1, "Bạn đã làm theo tỉ lệ thuận."]]
      };
    },
    () => {
      const [a, b] = until(() => two(2, 7), ([u, v]) => gcd(u, v) === 1);
      const k = R(2, 6);
      return {
        p: t`Một hình chữ nhật có hai cạnh tỉ lệ với $${a}$ và $${b}$, chu vi bằng $${2 * (a + b) * k}\text{ cm}$. Tính diện tích hình chữ nhật ($\text{cm}^2$).`,
        a: a * b * k * k,
        unit: CM2,
        s: [
          t`Nửa chu vi là $${(a + b) * k}\text{ cm}$. Gọi hai cạnh là $${a}k$ và $${b}k$ thì $${a + b}k = ${(a + b) * k}$, $k = ${k}$.`,
          t`Hai cạnh dài $${a * k}\text{ cm}$ và $${b * k}\text{ cm}$.`,
          t`Diện tích: $${a * k} \cdot ${b * k} = ${a * b * k * k}\text{ cm}^2$.`
        ],
        key: k,
        hint: "Tổng hai cạnh là nửa chu vi, không phải cả chu vi.",
        w: [[4 * a * b * k * k, "Bạn đã lấy cả chu vi làm tổng hai cạnh. Phải lấy nửa chu vi."], [a * b * k, "Cả hai cạnh đều phải nhân với k."]]
      };
    },
    () => {
      const [a, b, c] = pick([[2, 3, 4], [3, 4, 6], [2, 3, 6], [4, 6, 8], [3, 5, 6], [4, 5, 10], [2, 4, 5], [6, 8, 12]] as const);
      const L = lcm(lcm(a, b), c);
      const k = R(1, 4);
      const [x, y, z] = [(L / a) * k, (L / b) * k, (L / c) * k];
      return {
        p: t`Ba đội máy san ba khối đất như nhau. Đội một làm xong trong $${a}$ ngày, đội hai trong $${b}$ ngày, đội ba trong $${c}$ ngày. Đội một có nhiều hơn đội hai $${x - y}$ máy (các máy có năng suất như nhau). Hỏi cả ba đội có bao nhiêu máy?`,
        a: x + y + z,
        show: t`$${x + y + z}$ máy`,
        s: [
          t`Số máy và số ngày tỉ lệ nghịch: $${a}x = ${b}y = ${c}z$, nên $\frac{x}{${L / a}} = \frac{y}{${L / b}} = \frac{z}{${L / c}}$.`,
          t`Mỗi tỉ số bằng $\frac{x - y}{${L / a} - ${L / b}} = \frac{${x - y}}{${L / a - L / b}} = ${k}$.`,
          t`Số máy ba đội là $${x}; ${y}; ${z}$, tổng cộng $${x + y + z}$ máy.`
        ],
        key: k,
        hint: "Cùng khối lượng việc thì số máy và số ngày tỉ lệ nghịch.",
        w: [[x, "Đó mới là số máy của đội một."], [x + y, "Bạn đã bỏ quên đội ba."]]
      };
    }
  ],
  "g7-c3": [
    () => {
      const [a, b] = [R(2, 12), R(2, 12)];
      const c = R(1, a + b - 1);
      return {
        p: t`Thu gọn $${a}x^2 + ${b}x^2 - ${co(c)}x^2$ ta được $kx^2$. Tìm $k$.`,
        a: a + b - c,
        show: t`$k = ${a + b - c}$`,
        s: [t`Các đơn thức đồng dạng nên chỉ cộng trừ hệ số, giữ nguyên $x^2$.`, t`$k = ${a} + ${b} - ${c} = ${a + b - c}$.`],
        key: a + b,
        hint: "Cộng trừ các hệ số, giữ nguyên phần biến.",
        w: [[a + b + c, "Trước hạng tử cuối là dấu trừ."], [a + b, "Bạn đã bỏ quên hạng tử cuối."]]
      };
    },
    () => {
      const [a, d] = until(() => two(2, 9), ([u, v]) => u > v);
      const [b, e] = [nonZero(-9, 9), nonZero(-9, 9)];
      const [c, f] = [nonZero(-9, 9), nonZero(-9, 9)];
      return {
        p: t`Cho $A(x) = ${a}x^2 ${plusCo(b)}x ${plus(c)}$ và $B(x) = ${d}x^2 ${plusCo(e)}x ${plus(f)}$. Tìm hệ số của $x$ trong đa thức $A(x) - B(x)$.`,
        a: b - e,
        s: [t`Trừ các hệ số của $x$ với nhau: $${b} - (${e})$.`, t`Hệ số của $x$ là $${b - e}$.`],
        key: t`${b} - (${e})`,
        hint: "Bỏ ngoặc có dấu trừ đằng trước thì đổi dấu mọi hạng tử của B(x).",
        w: [[b + e, "Khi bỏ ngoặc có dấu trừ đằng trước, phải đổi dấu hạng tử của B(x)."], [a - d, t`Đó là hệ số của $x^2$.`]]
      };
    },
    () => {
      const [a, b, c] = until(() => [nonZero(-7, 7), nonZero(-7, 7), nonZero(-7, 7)] as const, ([u, v]) => u + v !== 0);
      return {
        p: t`Thu gọn tích $(x ${plus(a)})(x^2 ${plusCo(b)}x ${plus(c)})$. Hệ số của $x^2$ bằng bao nhiêu?`,
        a: a + b,
        s: [
          t`Hạng tử chứa $x^2$ có từ hai tích: $x \cdot (${co(b)}x) = ${co(b)}x^2$ và $${a} \cdot x^2 = ${co(a)}x^2$.`,
          t`Hệ số của $x^2$ là $${b} + (${a}) = ${a + b}$.`
        ],
        key: b,
        hint: "Tìm tất cả các cặp hạng tử có tích chứa x².",
        w: [[b, "Bạn còn thiếu tích của số hạng tự do trong ngoặc thứ nhất với x²."], [a * b + c, t`Đó là hệ số của $x$.`]]
      };
    },
    () => {
      const [a, b, c, r] = until(
        () => [nonZero(-5, 5), nonZero(-6, 6), nonZero(-9, 9), R(2, 4)] as const,
        ([u, v, , w]) => w * w * w + u * w * w + v * w !== 0
      );
      const f = (x: number) => x ** 3 + a * x * x + b * x + c;
      return {
        p: t`Tìm số dư của phép chia đa thức $P(x) = x^3 ${plusCo(a)}x^2 ${plusCo(b)}x ${plus(c)}$ cho $x - ${r}$.`,
        a: f(r),
        s: [
          t`Viết $P(x) = (x - ${r}) \cdot Q(x) + R$, trong đó $R$ là một số.`,
          t`Thay $x = ${r}$: $P(${r}) = 0 \cdot Q(${r}) + R = R$.`,
          t`$P(${r}) = ${r ** 3} ${plus(a * r * r)} ${plus(b * r)} ${plus(c)} = ${f(r)}$, vậy số dư là $${f(r)}$.`
        ],
        key: `P(${r})`,
        hint: "Thay vào P(x) giá trị của x làm cho số chia bằng 0.",
        w: [[c, t`Đó là hệ số tự do, tức số dư khi chia cho $x$.`], [f(-r), t`Số chia bằng $0$ khi $x = ${r}$, không phải $x = -${r}$.`]]
      };
    }
  ],
  "g7-c4": [
    () => {
      const x = until(() => R(20, 160), (v) => v !== 90);
      return {
        p: t`Hai đường thẳng $xx'$ và $yy'$ cắt nhau tại $O$. Biết $\widehat{xOy} = ${x}^\circ$. Tính $\widehat{x'Oy'}$.`,
        a: x,
        unit: DEG,
        s: [t`$\widehat{x'Oy'}$ và $\widehat{xOy}$ là hai góc đối đỉnh.`, t`Hai góc đối đỉnh bằng nhau nên $\widehat{x'Oy'} = ${x}^\circ$.`],
        key: "đối đỉnh",
        hint: "Vẽ hình và xem hai góc ở vị trí nào với nhau.",
        w: [[180 - x, "Hai góc này đối đỉnh nên bằng nhau, không phải kề bù."]]
      };
    },
    () => {
      const x = R(15, 85) * 2;
      return {
        p: t`Cho $\widehat{xOy} = ${x}^\circ$, tia $Ot$ là tia phân giác của góc đó, tia $Oz$ là tia đối của tia $Ot$. Tính $\widehat{xOz}$.`,
        a: 180 - x / 2,
        unit: DEG,
        s: [t`$\widehat{xOt} = ${x}^\circ : 2 = ${x / 2}^\circ$.`, t`$\widehat{xOt}$ và $\widehat{xOz}$ kề bù nên $\widehat{xOz} = 180^\circ - ${x / 2}^\circ = ${180 - x / 2}^\circ$.`],
        key: x / 2,
        hint: "Tính góc xOt trước, rồi dùng hai góc kề bù.",
        w: [[x / 2, t`Đó là $\widehat{xOt}$. Đề hỏi góc với tia đối của $Ot$.`], [180 - x, "Phải lấy một nửa góc xOy trước khi trừ."]]
      };
    },
    () => {
      const d = R(5, 70) * 2;
      return {
        p: t`Hai góc kề bù có số đo hơn kém nhau $${d}^\circ$. Tính số đo góc lớn hơn.`,
        a: 90 + d / 2,
        unit: DEG,
        s: [t`Tổng hai góc là $180^\circ$, hiệu là $${d}^\circ$.`, t`Góc lớn: $(180^\circ + ${d}^\circ) : 2 = ${90 + d / 2}^\circ$.`],
        key: 180 + d,
        hint: "Đây là bài toán tìm hai số khi biết tổng và hiệu.",
        w: [[90 - d / 2, "Đó là góc nhỏ hơn."], [90 + d, "Chỉ cộng một nửa hiệu vào mỗi phần bằng nhau."]]
      };
    },
    () => {
      const [m, u] = until(() => [R(2, 5), R(10, 45)] as const, ([p, q]) => (p + 1) * q < 180 && (p * q) % 2 === 0);
      const all = (m + 1) * u;
      return {
        p: t`Cho $\widehat{AOB} = ${all}^\circ$. Tia $OC$ nằm giữa hai tia $OA$ và $OB$ sao cho $\widehat{AOC} = ${m} \cdot \widehat{BOC}$. Tia $OD$ là tia phân giác của $\widehat{AOC}$. Tính $\widehat{BOD}$.`,
        a: u + (m * u) / 2,
        unit: DEG,
        s: [
          t`$\widehat{BOC} = ${all}^\circ : (${m} + 1) = ${u}^\circ$ và $\widehat{AOC} = ${m * u}^\circ$.`,
          t`$\widehat{COD} = ${m * u}^\circ : 2 = ${(m * u) / 2}^\circ$.`,
          t`$\widehat{BOD} = \widehat{BOC} + \widehat{COD} = ${u}^\circ + ${(m * u) / 2}^\circ = ${u + (m * u) / 2}^\circ$.`
        ],
        key: u,
        hint: "Tính góc BOC trước bằng cách chia góc AOB thành các phần bằng nhau.",
        w: [[(m * u) / 2, t`Đó là $\widehat{COD}$. Còn phải cộng $\widehat{BOC}$.`], [u, t`Đó là $\widehat{BOC}$.`], [m * u, t`Đó là $\widehat{AOC}$.`]]
      };
    }
  ],
  "g7-c5": [
    () => {
      const [a, b] = until(() => [R(25, 100), R(20, 80)] as const, ([u, v]) => u + v < 165 && u + v !== 90);
      return {
        p: t`Tam giác $ABC$ có $\widehat{A} = ${a}^\circ$, $\widehat{B} = ${b}^\circ$. Tính số đo góc ngoài tại đỉnh $C$.`,
        a: a + b,
        unit: DEG,
        s: [t`Góc ngoài của tam giác bằng tổng hai góc trong không kề với nó.`, t`Góc ngoài tại $C$ bằng $${a}^\circ + ${b}^\circ = ${a + b}^\circ$.`],
        key: t`${a} + ${b}`,
        hint: "Góc ngoài bằng tổng hai góc trong không kề với nó.",
        w: [[180 - a - b, "Đó là góc trong tại C. Góc ngoài kề bù với góc này."]]
      };
    },
    () => {
      const x = until(() => R(15, 75), (v) => v !== 45);
      return {
        p: t`Tam giác $ABC$ vuông tại $A$ có $\widehat{B} = ${x}^\circ$. Tính $\widehat{C}$.`,
        a: 90 - x,
        unit: DEG,
        s: [t`Trong tam giác vuông, hai góc nhọn phụ nhau.`, t`$\widehat{C} = 90^\circ - ${x}^\circ = ${90 - x}^\circ$.`],
        key: "phụ nhau",
        hint: "Hai góc nhọn của tam giác vuông có tổng 90°.",
        w: [[180 - x, "Bạn đã quên góc vuông tại A."], [x, "Hai góc nhọn chỉ bằng nhau khi tam giác vuông cân."]]
      };
    },
    () => {
      const [a, b] = until(() => [R(6, 30), R(2, 14)] as const, ([u, v]) => 2 * v <= u);
      const [x, y] = Math.random() < 0.5 ? [a, b] : [b, a];
      return {
        p: t`Một tam giác cân có độ dài hai cạnh là $${x}\text{ cm}$ và $${y}\text{ cm}$. Tính chu vi tam giác đó (cm).`,
        a: 2 * a + b,
        unit: CM,
        s: [
          t`Nếu cạnh bên là $${b}\text{ cm}$ thì $${b} + ${b} = ${2 * b}$ không lớn hơn $${a}$, trái với bất đẳng thức tam giác.`,
          t`Vậy cạnh bên là $${a}\text{ cm}$, chu vi bằng $${a} + ${a} + ${b} = ${2 * a + b}\text{ cm}$.`
        ],
        key: "bất đẳng thức tam giác",
        hint: "Thử lần lượt từng cạnh làm cạnh bên và kiểm tra bất đẳng thức tam giác.",
        w: [[a + 2 * b, "Với ba cạnh này thì không tạo được tam giác. Hãy kiểm tra bất đẳng thức tam giác."], [a + b, "Tam giác có ba cạnh, bạn mới cộng hai cạnh."]]
      };
    },
    () => {
      const x = until(() => R(10, 44) * 2, (v) => v !== 60);
      return {
        p: t`Tam giác $ABC$ cân tại $A$ có $\widehat{A} = ${x}^\circ$. Kẻ đường cao $BH$ ($H$ thuộc $AC$). Tính $\widehat{HBC}$.`,
        a: x / 2,
        unit: DEG,
        s: [
          t`$\widehat{C} = (180^\circ - ${x}^\circ) : 2 = ${90 - x / 2}^\circ$.`,
          t`Tam giác $HBC$ vuông tại $H$ nên $\widehat{HBC} = 90^\circ - ${90 - x / 2}^\circ = ${x / 2}^\circ$.`
        ],
        key: 90 - x / 2,
        hint: "Tính góc C của tam giác cân, rồi xét tam giác vuông HBC.",
        w: [[90 - x, t`Đó là $\widehat{ABH}$.`], [90 - x / 2, t`Đó là $\widehat{C}$. Còn phải lấy $90^\circ$ trừ đi.`]]
      };
    }
  ],
  // ==================== LỚP 8 ====================
  "g8-c1": [
    () => {
      const a = R(3, 25);
      return {
        p: t`Khai triển $(x - ${a})(x + ${a})$ ta được $x^2 - k$. Tìm $k$.`,
        a: a * a,
        show: t`$k = ${a * a}$`,
        s: [t`Dùng hằng đẳng thức $(A - B)(A + B) = A^2 - B^2$.`, t`$(x - ${a})(x + ${a}) = x^2 - ${a}^2$, nên $k = ${a}^2 = ${a * a}$.`],
        key: t`${a}^2`,
        hint: "Đây là hiệu hai bình phương.",
        w: [[2 * a, "Bình phương là nhân với chính nó, không phải nhân 2."], [a, "Bạn quên bình phương số hạng thứ hai."]]
      };
    },
    () => {
      const s = R(3, 10) * 10;
      const a = until(() => R(5, s - 5), (v) => v % 10 !== 0);
      const b = s - a;
      return {
        p: t`Tính nhanh $N = ${a}^2 + 2 \cdot ${a} \cdot ${b} + ${b}^2$.`,
        a: s * s,
        s: [t`$N$ có dạng $A^2 + 2AB + B^2 = (A + B)^2$.`, t`$N = (${a} + ${b})^2 = ${s}^2 = ${s * s}$.`],
        key: s,
        hint: "Nhận ra bình phương của một tổng.",
        w: [[s, "Bạn quên bình phương tổng."], [a * a + b * b, "Bạn đã bỏ quên hạng tử ở giữa."]]
      };
    },
    () => {
      const [d, p] = [R(2, 12), R(2, 40)];
      return {
        p: t`Cho $x - y = ${d}$ và $xy = ${p}$. Tính $x^2 + y^2$.`,
        a: d * d + 2 * p,
        s: [t`$(x - y)^2 = x^2 - 2xy + y^2$ nên $x^2 + y^2 = (x - y)^2 + 2xy$.`, t`$x^2 + y^2 = ${d}^2 + 2 \cdot ${p} = ${d * d} + ${2 * p} = ${d * d + 2 * p}$.`],
        key: d * d,
        hint: "Viết x² + y² theo (x − y)² và xy.",
        w: [[d * d - 2 * p, "Với hiệu x − y thì phải cộng 2xy, không trừ."], [d * d, "Bạn quên cộng 2xy."]]
      };
    },
    () => {
      const [x, y] = until(() => [nonZero(-5, 8), nonZero(-5, 8)] as const, ([u, v]) => u + v > 1 && u !== v);
      const [s, p] = [x + y, x * y];
      return {
        p: t`Cho $x + y = ${s}$ và $xy = ${p}$. Tính $x^3 + y^3$.`,
        a: s ** 3 - 3 * p * s,
        s: [
          t`$(x + y)^3 = x^3 + y^3 + 3xy(x + y)$.`,
          t`Suy ra $x^3 + y^3 = (x + y)^3 - 3xy(x + y)$.`,
          t`$x^3 + y^3 = ${s}^3 - 3 \cdot (${p}) \cdot ${s} = ${s ** 3} ${plus(-3 * p * s)} = ${s ** 3 - 3 * p * s}$.`
        ],
        key: s ** 3,
        hint: "Khai triển (x + y)³ rồi chuyển vế.",
        w: [[s ** 3, "Lập phương của một tổng không bằng tổng hai lập phương."], [s ** 3 + 3 * p * s, "Khi chuyển 3xy(x + y) sang vế kia phải đổi dấu."], [s ** 3 - 3 * p, "Bạn quên nhân 3xy với tổng x + y."]]
      };
    }
  ],
  "g8-c2": [
    () => {
      const [b, den, q] = [R(1, 9), R(2, 6), R(2, 9)];
      const m = b + den;
      const a = until(() => R(q, q + 6), (v) => den * v > m);
      return {
        p: t`Tính giá trị của phân thức $\frac{x + ${den * a - m}}{x - ${b}}$ tại $x = ${m}$.`,
        a,
        s: [t`Tử thức: $${m} + ${den * a - m} = ${den * a}$. Mẫu thức: $${m} - ${b} = ${den}$.`, t`Giá trị phân thức: $\frac{${den * a}}{${den}} = ${a}$.`],
        key: den * a,
        hint: "Thay số vào cả tử và mẫu, tính riêng rồi chia.",
        w: [[den * a, "Đó mới là giá trị của tử thức. Còn phải chia cho mẫu thức."], [den, "Đó là giá trị của mẫu thức."]]
      };
    },
    () => {
      const [c, m, q] = [R(1, 9), R(1, 9), R(2, 9)];
      const den = c + m;
      const a = R(1, den * q - 1);
      const b = den * q - a;
      return {
        p: t`Tính giá trị của biểu thức $\frac{${a}}{x + ${c}} + \frac{${b}}{x + ${c}}$ tại $x = ${m}$.`,
        a: q,
        s: [t`Hai phân thức cùng mẫu nên cộng tử, giữ nguyên mẫu: $\frac{${a} + ${b}}{x + ${c}} = \frac{${a + b}}{x + ${c}}$.`, t`Tại $x = ${m}$: $\frac{${a + b}}{${den}} = ${q}$.`],
        key: a + b,
        hint: "Cùng mẫu thì cộng tử với tử và giữ nguyên mẫu.",
        w: [[q / 2, "Bạn đã cộng cả hai mẫu. Cùng mẫu thì giữ nguyên mẫu."], [a + b, "Đó mới là tổng hai tử. Còn phải chia cho mẫu."]]
      };
    },
    () => {
      const [k, b, x] = until(() => [R(2, 5), R(1, 8), R(-6, 12)] as const, ([u, v, w]) => w !== v && (u - 1) * w - u * v !== 0);
      const a = (k - 1) * x - k * b;
      return {
        p: t`Tìm $x$ để giá trị của phân thức $\frac{x ${plus(a)}}{x - ${b}}$ bằng $${k}$.`,
        a: x,
        s: [
          t`Điều kiện $x \neq ${b}$. Ta có $x ${plus(a)} = ${k}(x - ${b})$.`,
          t`$x ${plus(a)} = ${k}x - ${k * b}$, suy ra $${co(k - 1)}x = ${a + k * b}$.`,
          t`Vậy $x = ${x}$ (thỏa mãn điều kiện).`
        ],
        key: a + k * b,
        hint: "Đặt điều kiện cho mẫu khác 0 rồi nhân chéo.",
        w: [[b, t`Tại $x = ${b}$ mẫu bằng $0$ nên phân thức không xác định.`], [(a + b) / (k - 1), t`Khi nhân phá ngoặc phải nhân $${k}$ với cả $${b}$.`]]
      };
    },
    () => {
      const [h, m, q] = until(() => [R(1, 8), R(2, 9), R(2, 12)] as const, ([, u, v]) => u !== v);
      return {
        p: t`Tìm giá trị lớn nhất của phân thức $\frac{${m * q}}{x^2 - ${2 * h}x + ${h * h + m}}$.`,
        a: q,
        s: [
          t`Mẫu thức: $x^2 - ${2 * h}x + ${h * h + m} = (x - ${h})^2 + ${m} \ge ${m}$.`,
          t`Mẫu dương và nhỏ nhất bằng $${m}$ khi $x = ${h}$, lúc đó phân thức lớn nhất.`,
          t`Giá trị lớn nhất là $\frac{${m * q}}{${m}} = ${q}$.`
        ],
        key: m,
        hint: "Tử là số dương cố định nên phân thức lớn nhất khi mẫu nhỏ nhất.",
        w: [[m, "Đó là giá trị nhỏ nhất của mẫu thức."], [h, "Đó là giá trị của x, không phải giá trị của phân thức."]]
      };
    }
  ],
  "g8-c3": [
    () => {
      const [a, b] = until(() => [nonZero(-9, 9), nonZero(-15, 15)] as const, ([u, v]) => u !== v);
      return {
        p: t`Đường thẳng $y = ${co(a)}x ${plus(b)}$ cắt trục tung tại điểm có tung độ bằng bao nhiêu?`,
        a: b,
        s: [t`Điểm trên trục tung có hoành độ $x = 0$.`, t`Thay $x = 0$ được $y = ${b}$.`],
        key: "x = 0",
        hint: "Mọi điểm trên trục tung đều có x = 0.",
        w: [[a, "Đó là hệ số góc."], [-b / a, "Đó là hoành độ giao điểm với trục hoành."]]
      };
    },
    () => {
      const [a, m, b] = [nonZero(-6, 6), nonZero(-6, 6), nonZero(-12, 12)];
      const n = a * m + b;
      return {
        p: t`Tìm $b$ để đường thẳng $y = ${co(a)}x + b$ đi qua điểm $M(${m}; ${n})$.`,
        a: b,
        show: t`$b = ${b}$`,
        s: [t`Thay tọa độ $M$ vào: $${n} = ${a} \cdot (${m}) + b$.`, t`$b = ${n} ${plus(-a * m)} = ${b}$.`],
        key: a * m,
        hint: "Tọa độ điểm nằm trên đường thẳng phải thỏa mãn phương trình của nó.",
        w: [[n + a * m, "Khi chuyển vế phải đổi dấu."], [m - a * n, "Bạn đã đổi chỗ hoành độ và tung độ. Trong M(x; y), số đứng trước là x."]]
      };
    },
    () => {
      const [k, q, n, x] = until(
        () => {
          const [u, v, w] = [R(3, 8), R(2, 5), R(2, 20)];
          return [u, v, w, (w * (v - 1)) / (u - v)] as const;
        },
        ([u, v, , c]) => u > v && Number.isInteger(c) && c >= 2 && c <= 16 && u * c - c >= 20 && u * c <= 60
      );
      return {
        p: t`Năm nay tuổi mẹ gấp $${k}$ lần tuổi con. Sau $${n}$ năm nữa, tuổi mẹ gấp $${q}$ lần tuổi con. Hỏi năm nay con bao nhiêu tuổi?`,
        a: x,
        show: t`$${x}$ tuổi`,
        s: [
          t`Gọi tuổi con năm nay là $x$, tuổi mẹ là $${k}x$.`,
          t`Sau $${n}$ năm: $${k}x + ${n} = ${q}(x + ${n})$.`,
          t`$${k}x + ${n} = ${q}x + ${q * n}$, suy ra $${co(k - q)}x = ${q * n - n}$ và $x = ${x}$.`
        ],
        key: q * n - n,
        hint: "Sau n năm thì cả hai mẹ con đều thêm n tuổi.",
        w: [[k * x, "Đó là tuổi mẹ năm nay."], [x + n, t`Đó là tuổi con sau $${n}$ năm.`], [(q * n) / (k - q), "Bạn đã quên cộng thêm số năm vào tuổi mẹ."]]
      };
    },
    () => {
      const [a1, a2, x0, k, y0] = until(
        () => [nonZero(-5, 5), nonZero(-5, 5), nonZero(-5, 5), nonZero(-5, 5), R(-9, 9)] as const,
        ([u, v, x, w, y]) => u !== v && w !== u && w !== v && y - u * x !== 0 && y - v * x !== 0
      );
      return {
        p: t`Tìm $m$ để ba đường thẳng $y = ${co(a1)}x ${plus(y0 - a1 * x0)}$, $y = ${co(a2)}x ${plus(y0 - a2 * x0)}$ và $y = ${co(k)}x + m$ cùng đi qua một điểm.`,
        a: y0 - k * x0,
        show: t`$m = ${y0 - k * x0}$`,
        s: [
          t`Hoành độ giao điểm của hai đường thẳng đầu: $${co(a1)}x ${plus(y0 - a1 * x0)} = ${co(a2)}x ${plus(y0 - a2 * x0)}$, được $x = ${x0}$.`,
          t`Khi đó $y = ${y0}$, giao điểm là $(${x0}; ${y0})$.`,
          t`Đường thẳng thứ ba đi qua điểm này: $${y0} = ${k} \cdot (${x0}) + m$, suy ra $m = ${y0 - k * x0}$.`
        ],
        key: `(${x0}; ${y0})`,
        hint: "Tìm giao điểm của hai đường thẳng đã biết trước.",
        w: [[y0 + k * x0, "Khi chuyển vế phải đổi dấu."], [y0, "Đó là tung độ giao điểm. Còn phải thay vào đường thẳng thứ ba."]]
      };
    }
  ],
  "g8-c4": [
    () => {
      const x = until(() => R(40, 140), (v) => v !== 90);
      return {
        p: t`Hình bình hành $ABCD$ có $\widehat{A} = ${x}^\circ$. Tính $\widehat{B}$.`,
        a: 180 - x,
        unit: DEG,
        s: [t`Hai góc kề một cạnh của hình bình hành bù nhau.`, t`$\widehat{B} = 180^\circ - ${x}^\circ = ${180 - x}^\circ$.`],
        key: "bù nhau",
        hint: "AD song song với BC nên góc A và góc B là hai góc trong cùng phía.",
        w: [[x, "Góc bằng góc A là góc đối, tức góc C."]]
      };
    },
    () => {
      const P = R(5, 25) * 4;
      return {
        p: t`Tam giác $ABC$ có chu vi $${P}\text{ cm}$. Gọi $M, N$ lần lượt là trung điểm của $AB$ và $AC$. Tính chu vi tam giác $AMN$ (cm).`,
        a: P / 2,
        unit: CM,
        s: [t`$AM = \frac{1}{2}AB$, $AN = \frac{1}{2}AC$ và $MN = \frac{1}{2}BC$ vì $MN$ là đường trung bình.`, t`Chu vi tam giác $AMN$ bằng $\frac{1}{2} \cdot ${P} = ${P / 2}\text{ cm}$.`],
        key: "đường trung bình",
        hint: "Mỗi cạnh của tam giác AMN bằng một nửa cạnh tương ứng của tam giác ABC.",
        w: [[P / 4, "Một phần tư là tỉ số diện tích. Chu vi chỉ giảm một nửa."], [2 * P, "Tam giác AMN nhỏ hơn tam giác ABC."]]
      };
    },
    () => {
      const [a, b, c] = rightTriangle();
      return {
        p: t`Hình thoi có hai đường chéo dài $${2 * a}\text{ cm}$ và $${2 * b}\text{ cm}$. Tính độ dài cạnh hình thoi (cm).`,
        a: c,
        unit: CM,
        s: [
          t`Hai đường chéo vuông góc và cắt nhau tại trung điểm mỗi đường, nên nửa đường chéo dài $${a}\text{ cm}$ và $${b}\text{ cm}$.`,
          t`Cạnh hình thoi: $\sqrt{${a}^2 + ${b}^2} = \sqrt{${c * c}} = ${c}\text{ cm}$.`
        ],
        key: c * c,
        hint: "Hai nửa đường chéo và một cạnh tạo thành tam giác vuông.",
        w: [[2 * c, "Bạn quên chia đôi các đường chéo trước khi dùng định lý Pythagore."], [a + b, "Phải cộng bình phương rồi lấy căn, không cộng hai nửa đường chéo."]]
      };
    },
    () => {
      const [a, b, k] = until(() => [R(2, 9), R(3, 12), R(1, 4)] as const, ([u, v]) => u < v && gcd(u, v) === 1);
      const m = R(1, 3);
      return {
        p: t`Hình thang $ABCD$ có $AB \parallel CD$, $AB = ${a * m}\text{ cm}$, $CD = ${b * m}\text{ cm}$. Hai đường chéo cắt nhau tại $O$, biết $AC = ${(a + b) * k}\text{ cm}$. Tính $OA$ (cm).`,
        a: a * k,
        unit: CM,
        s: [
          t`Vì $AB \parallel CD$ nên $\frac{OA}{OC} = \frac{AB}{CD} = \frac{${a}}{${b}}$.`,
          t`Suy ra $\frac{OA}{AC} = \frac{${a}}{${a + b}}$.`,
          t`$OA = ${(a + b) * k} \cdot \frac{${a}}{${a + b}} = ${a * k}\text{ cm}$.`
        ],
        key: t`${a}/${a + b}`,
        hint: "Dùng định lý Thalès để tính tỉ số OA : OC.",
        w: [[b * k, t`Đó là $OC$.`], [((a + b) * k) / 2, "Chỉ hình bình hành mới có hai đường chéo cắt nhau tại trung điểm."]]
      };
    }
  ],
  "g8-c5": [
    () => {
      const [a, b, c] = until(() => [R(2, 9), R(3, 15), R(3, 15)] as const, ([u, v, w]) => u !== v && u !== w && (v * w) % u === 0);
      return {
        p: t`Cho $\triangle ABC$ đồng dạng với $\triangle DEF$. Biết $AB = ${a}\text{ cm}$, $DE = ${b}\text{ cm}$, $BC = ${c}\text{ cm}$. Tính $EF$ (cm).`,
        a: (b * c) / a,
        unit: CM,
        s: [t`Hai tam giác đồng dạng nên $\frac{AB}{DE} = \frac{BC}{EF}$.`, t`$EF = \frac{BC \cdot DE}{AB} = \frac{${c} \cdot ${b}}{${a}} = ${(b * c) / a}\text{ cm}$.`],
        key: b * c,
        hint: "Các cạnh tương ứng của hai tam giác đồng dạng thì tỉ lệ.",
        w: [[c + b - a, "Các cạnh tỉ lệ với nhau, không phải hơn kém nhau cùng một số."], [b * c, t`Còn phải chia cho $AB = ${a}$.`]]
      };
    },
    () => {
      const [h, s, S] = until(() => [R(2, 6), R(2, 8), R(8, 60)] as const, ([u, v, w]) => u !== v && v < w && (u * w) % v === 0);
      return {
        p: t`Cùng một lúc, một cọc cao $${h}\text{ m}$ cắm thẳng đứng có bóng trên mặt đất dài $${s}\text{ m}$, còn một cái cây có bóng dài $${S}\text{ m}$. Tính chiều cao của cây (m).`,
        a: (h * S) / s,
        unit: M,
        s: [t`Hai tam giác vuông tạo bởi cọc, cây và bóng của chúng đồng dạng, nên chiều cao tỉ lệ với bóng.`, t`Chiều cao cây: $\frac{${h} \cdot ${S}}{${s}} = ${(h * S) / s}\text{ m}$.`],
        key: h * S,
        hint: "Tia nắng song song nên hai tam giác vuông đồng dạng.",
        w: [[S + h - s, "Chiều cao và bóng tỉ lệ với nhau, không phải hơn kém nhau cùng một số."], [h * S, t`Còn phải chia cho bóng của cọc.`]]
      };
    },
    () => {
      const [a, b, c] = rightTriangle();
      return {
        p: t`Tam giác $ABC$ cân tại $A$ có $AB = AC = ${c}\text{ cm}$, $BC = ${2 * a}\text{ cm}$. Tính diện tích tam giác $ABC$ ($\text{cm}^2$).`,
        a: a * b,
        unit: CM2,
        s: [
          t`Kẻ đường cao $AH$ thì $H$ là trung điểm $BC$, $HB = ${a}\text{ cm}$.`,
          t`$AH = \sqrt{${c}^2 - ${a}^2} = ${b}\text{ cm}$.`,
          t`Diện tích: $\frac{1}{2} \cdot ${2 * a} \cdot ${b} = ${a * b}\text{ cm}^2$.`
        ],
        key: b,
        hint: "Đường cao từ đỉnh của tam giác cân cũng là đường trung tuyến.",
        w: [[2 * a * b, "Bạn quên chia 2 khi tính diện tích."], [a * c, "Bạn đã dùng cạnh bên thay cho đường cao."]]
      };
    },
    () => {
      const [m, n] = until(() => two(1, 5), ([u, v]) => gcd(u, v) === 1);
      const k = R(1, 6);
      return {
        p: t`Tam giác $ABC$ vuông tại $A$, đường cao $AH$. Biết $HB = ${k * m * m}\text{ cm}$, $HC = ${k * n * n}\text{ cm}$. Tính $AH$ (cm).`,
        a: k * m * n,
        unit: CM,
        s: [
          t`$\widehat{BAH} = \widehat{C}$ (cùng phụ với $\widehat{B}$) nên $\triangle HBA$ đồng dạng với $\triangle HAC$.`,
          t`Suy ra $\frac{HB}{HA} = \frac{HA}{HC}$, tức $AH^2 = HB \cdot HC = ${k * m * m} \cdot ${k * n * n} = ${(k * m * n) ** 2}$.`,
          t`Vậy $AH = ${k * m * n}\text{ cm}$.`
        ],
        key: (k * m * n) ** 2,
        hint: "Chứng minh hai tam giác HBA và HAC đồng dạng.",
        w: [[(k * m * n) ** 2, t`Đó là $AH^2$. Còn phải lấy căn.`], [k * (m * m + n * n), t`Đó là độ dài $BC$.`], [(k * (m * m + n * n)) / 2, t`Đó là độ dài đường trung tuyến ứng với $BC$, không phải đường cao.`]]
      };
    }
  ],
  // ==================== LỚP 9 ====================
  "g9-c1": [
    () => {
      const [a, b, x, y] = [R(2, 7), R(2, 7), nonZero(-6, 8), nonZero(-6, 8)];
      return {
        p: t`Tìm $m$ để cặp số $(${x}; m)$ là một nghiệm của phương trình $${a}x + ${b}y = ${a * x + b * y}$.`,
        a: y,
        show: t`$m = ${y}$`,
        s: [t`Thay $x = ${x}$, $y = m$: $${a} \cdot (${x}) + ${b}m = ${a * x + b * y}$.`, t`$${b}m = ${b * y}$, suy ra $m = ${y}$.`],
        key: b * y,
        hint: "Thay x và y vào phương trình rồi tìm m.",
        w: [[b * y, t`Còn phải chia cho hệ số $${b}$ của $y$.`], [(2 * a * x + b * y) / b, "Khi chuyển vế phải đổi dấu."]]
      };
    },
    () => {
      const [k, x] = [R(2, 7), R(2, 15)];
      return {
        p: t`Giải hệ phương trình $\begin{cases} y = ${k}x \\ x + y = ${(k + 1) * x} \end{cases}$. Tìm $y$.`,
        a: k * x,
        show: t`$y = ${k * x}$`,
        s: [t`Thế $y = ${k}x$ vào phương trình thứ hai: $x + ${k}x = ${(k + 1) * x}$, nên $x = ${x}$.`, t`$y = ${k} \cdot ${x} = ${k * x}$.`],
        key: x,
        hint: "Thế y theo x vào phương trình còn lại.",
        w: [[x, "Đó là x. Đề hỏi y."], [(k + 1) * x, "Đó là tổng x + y."]]
      };
    },
    () => {
      const [q, n] = [R(2, 7), R(5, 20)];
      const r = R(1, n - 1);
      return {
        p: t`Hai số tự nhiên có tổng bằng $${n * (q + 1) + r}$. Lấy số lớn chia cho số bé được thương là $${q}$ và số dư là $${r}$. Tìm số lớn.`,
        a: n * q + r,
        s: [
          t`Gọi số lớn là $x$, số bé là $y$: $x + y = ${n * (q + 1) + r}$ và $x = ${q}y + ${r}$.`,
          t`Thế vào: $${q + 1}y + ${r} = ${n * (q + 1) + r}$, nên $y = ${n}$.`,
          t`$x = ${q} \cdot ${n} + ${r} = ${n * q + r}$.`
        ],
        key: n,
        hint: "Số bị chia bằng số chia nhân thương cộng số dư.",
        w: [[n, "Đó là số bé."], [n * q, "Bạn quên cộng số dư."]]
      };
    },
    () => {
      const [v, w, s] = until(
        () => {
          const [x, y] = [R(8, 30), R(1, 6)];
          return [x, y, lcm(x + y, x - y) * R(1, 2)] as const;
        },
        ([, , z]) => z >= 24 && z <= 240
      );
      const [t1, t2] = [s / (v + w), s / (v - w)];
      return {
        p: t`Một ca nô đi xuôi dòng quãng sông dài $${s}\text{ km}$ hết $${t1}$ giờ và đi ngược dòng quãng sông đó hết $${t2}$ giờ. Tính tốc độ của dòng nước (km/h), biết tốc độ riêng của ca nô không đổi.`,
        a: w,
        unit: t`\text{ km/h}`,
        s: [
          t`Tốc độ xuôi dòng: $${s} : ${t1} = ${v + w}$; ngược dòng: $${s} : ${t2} = ${v - w}$ (km/h).`,
          t`Gọi tốc độ riêng của ca nô là $x$, của dòng nước là $y$: $x + y = ${v + w}$ và $x - y = ${v - w}$.`,
          t`Trừ hai phương trình: $2y = ${2 * w}$, suy ra $y = ${w}$ (km/h).`
        ],
        key: 2 * w,
        hint: "Xuôi dòng thì cộng tốc độ dòng nước, ngược dòng thì trừ.",
        w: [[2 * w, "Hiệu hai tốc độ bằng hai lần tốc độ dòng nước, còn phải chia 2."], [v, "Đó là tốc độ riêng của ca nô."]]
      };
    }
  ],
  "g9-c2": [
    () => {
      const a = until(() => R(-12, 12), (v) => Math.abs(v) > 1);
      return {
        p: t`Tính $\sqrt[3]{${a ** 3}}$.`,
        a,
        s: [t`Tìm số có lập phương bằng $${a ** 3}$.`, t`$(${a})^3 = ${a ** 3}$ nên $\sqrt[3]{${a ** 3}} = ${a}$.`],
        key: t`(${a})^3`,
        hint: "Căn bậc ba của số âm là số âm.",
        w: [[-a, "Căn bậc ba giữ nguyên dấu của số dưới căn."], [a ** 3 / 3, "Căn bậc ba không phải là chia cho 3."]]
      };
    },
    () => {
      const [k, p] = until(() => [R(2, 12), pick([2, 3, 5, 6, 7])] as const, ([u, v]) => u !== v);
      return {
        p: t`Viết $\sqrt{${k * k * p}}$ dưới dạng $a\sqrt{${p}}$ với $a$ là số tự nhiên. Tìm $a$.`,
        a: k,
        show: t`$a = ${k}$`,
        s: [t`$${k * k * p} = ${k * k} \cdot ${p}$.`, t`$\sqrt{${k * k * p}} = \sqrt{${k * k}} \cdot \sqrt{${p}} = ${k}\sqrt{${p}}$.`],
        key: k * k,
        hint: "Tách số dưới căn thành tích của một số chính phương.",
        w: [[k * k, "Khi đưa ra ngoài dấu căn phải lấy căn bậc hai của số chính phương."], [k * p, t`$${p}$ vẫn còn trong dấu căn, không nhân ra ngoài.`]]
      };
    },
    () => {
      const [a, x, c] = until(() => [R(2, 7), nonZero(-8, 20), R(2, 12)] as const, ([u, v, w]) => w * w - u * v !== 0);
      const b = c * c - a * x;
      return {
        p: t`Giải phương trình $\sqrt{${a}x ${plus(b)}} = ${c}$. Tìm $x$.`,
        a: x,
        show: t`$x = ${x}$`,
        s: [t`Bình phương hai vế: $${a}x ${plus(b)} = ${c * c}$.`, t`$${a}x = ${c * c - b}$, suy ra $x = ${x}$ (vế phải dương nên nghiệm thỏa mãn).`],
        key: c * c,
        hint: "Vế phải không âm nên có thể bình phương hai vế.",
        w: [[(c - b) / a, "Bạn quên bình phương vế phải."], [a * x, t`Còn phải chia cho hệ số $${a}$.`]]
      };
    },
    () => {
      const [a, c] = [R(2, 9), nonZero(-10, 60)];
      return {
        p: t`Tìm giá trị nhỏ nhất của biểu thức $A = x - ${2 * a}\sqrt{x} ${plus(c)}$ với $x \ge 0$.`,
        a: c - a * a,
        s: [t`$A = (\sqrt{x})^2 - 2 \cdot ${a}\sqrt{x} + ${a * a} ${plus(c - a * a)} = (\sqrt{x} - ${a})^2 ${plus(c - a * a)}$.`, t`Vì $(\sqrt{x} - ${a})^2 \ge 0$ nên $A \ge ${c - a * a}$.`, t`Dấu bằng khi $x = ${a * a}$. Giá trị nhỏ nhất là $${c - a * a}$.`],
        key: a * a,
        hint: "Viết biểu thức thành bình phương của một hiệu cộng một số.",
        w: [[c, t`Đó là giá trị tại $x = 0$, chưa phải nhỏ nhất.`], [a * a, "Đó là giá trị của x khi biểu thức nhỏ nhất."], [c + a * a, t`Thêm $${a * a}$ để có bình phương thì phải bớt đi $${a * a}$.`]]
      };
    }
  ],
  "g9-c3": [
    () => {
      const [a, m] = [until(() => R(-5, 5), (v) => Math.abs(v) > 1), until(() => R(-6, 6), (v) => Math.abs(v) > 1)];
      return {
        p: t`Cho hàm số $y = ${a}x^2$. Tính giá trị của $y$ khi $x = ${m}$.`,
        a: a * m * m,
        s: [t`Bình phương trước: $(${m})^2 = ${m * m}$.`, t`$y = ${a} \cdot ${m * m} = ${a * m * m}$.`],
        key: m * m,
        hint: "Chỉ bình phương x, rồi mới nhân với hệ số.",
        w: [[(a * m) ** 2, "Chỉ bình phương x, không bình phương cả hệ số."], [-a * m * m, "Bình phương của một số luôn dương, dấu của y theo dấu của hệ số."]]
      };
    },
    () => {
      const [a, x, y] = until(() => [R(2, 4), nonZero(-7, 7), nonZero(-7, 7)] as const, ([, u, v]) => u !== v && u + v !== 0);
      return {
        p: t`Phương trình $${a}x^2 ${plusCo(-a * (x + y))}x ${plus(a * x * y)} = 0$ có hai nghiệm $x_1, x_2$. Dùng định lý Vi-ét tính $x_1 x_2$.`,
        a: x * y,
        s: [t`Theo định lý Vi-ét, $x_1 x_2 = \frac{c}{a}$.`, t`$x_1 x_2 = \frac{${a * x * y}}{${a}} = ${x * y}$.`],
        key: t`\frac{${a * x * y}}{${a}}`,
        hint: "Tích hai nghiệm bằng c chia a.",
        w: [[a * x * y, "Bạn quên chia cho hệ số a."], [-x * y, "Tích hai nghiệm là c/a, không có dấu trừ."], [x + y, "Đó là tổng hai nghiệm."]]
      };
    },
    () => {
      const [w, d] = [R(4, 25), R(2, 15)];
      return {
        p: t`Một khu đất hình chữ nhật có chiều dài hơn chiều rộng $${d}\text{ m}$ và diện tích $${w * (w + d)}\text{ m}^2$. Tính chiều rộng khu đất (m).`,
        a: w,
        unit: M,
        s: [
          t`Gọi chiều rộng là $x$ ($x > 0$), chiều dài là $x + ${d}$: $x(x + ${d}) = ${w * (w + d)}$.`,
          t`$x^2 + ${d}x - ${w * (w + d)} = 0$ có hai nghiệm $${w}$ và $${-w - d}$.`,
          t`Vì $x > 0$ nên chiều rộng là $${w}\text{ m}$.`
        ],
        key: t`x^2 + ${d}x - ${w * (w + d)} = 0`,
        hint: "Đặt chiều rộng là x và lập phương trình bậc hai từ diện tích.",
        w: [[w + d, "Đó là chiều dài."], [(w * (w + d)) / d, "Chiều dài hơn chiều rộng chứ không phải bằng số đó."]]
      };
    },
    () => {
      const [a, k] = [R(1, 5), nonZero(-6, 6)];
      return {
        p: t`Tìm $m$ để đường thẳng $y = ${co(2 * a * k)}x + m$ và parabol $y = ${co(a)}x^2$ có đúng một điểm chung.`,
        a: -a * k * k,
        show: t`$m = ${-a * k * k}$`,
        s: [
          t`Phương trình hoành độ giao điểm: $${co(a)}x^2 ${plusCo(-2 * a * k)}x - m = 0$.`,
          t`Có đúng một điểm chung khi $\Delta = ${(2 * a * k) ** 2} + ${4 * a}m = 0$.`,
          t`Suy ra $m = ${-a * k * k}$.`
        ],
        key: (2 * a * k) ** 2,
        hint: "Đúng một điểm chung nghĩa là phương trình hoành độ giao điểm có nghiệm kép.",
        w: [[a * k * k, "Hệ số tự do của phương trình là −m, chú ý dấu khi tính Δ."], [-4 * a * k * k, t`Còn phải chia cho $4a$ cho đúng.`]]
      };
    }
  ],
  "g9-c4": [
    () => {
      const x = until(() => R(5, 85), (v) => v !== 45);
      return {
        p: t`Biết $\sin ${x}^\circ = \cos y^\circ$ với $y^\circ$ là góc nhọn. Tìm $y$.`,
        a: 90 - x,
        show: t`$y = ${90 - x}$`,
        s: [t`Hai góc phụ nhau thì sin góc này bằng côsin góc kia.`, t`$y = 90 - ${x} = ${90 - x}$.`],
        key: "phụ nhau",
        hint: "Nhớ quan hệ tỉ số lượng giác của hai góc phụ nhau.",
        w: [[x, t`$\sin ${x}^\circ$ chỉ bằng $\cos ${x}^\circ$ khi góc là $45^\circ$.`], [180 - x, "Hai góc phải phụ nhau (tổng 90°), không phải bù nhau."]]
      };
    },
    () => {
      const [a, b, c] = pick([[3, 4, 5], [4, 3, 5], [5, 12, 13], [12, 5, 13], [8, 15, 17], [15, 8, 17]] as const);
      const k = R(1, 6);
      return {
        p: t`Tam giác $ABC$ vuông tại $A$ có $AB = ${a * k}\text{ cm}$ và $\tan B = \frac{${b}}{${a}}$. Tính $AC$ (cm).`,
        a: b * k,
        unit: CM,
        s: [t`$\tan B = \frac{AC}{AB}$ nên $AC = AB \cdot \tan B$.`, t`$AC = ${a * k} \cdot \frac{${b}}{${a}} = ${b * k}\text{ cm}$.`],
        key: t`\frac{${b}}{${a}}`,
        hint: "Tang bằng cạnh đối chia cạnh kề.",
        w: [[c * k, t`Đó là độ dài cạnh huyền $BC$.`], [(a * a * k) / b, "Bạn đã chia cho tang. Cạnh đối bằng cạnh kề nhân tang."]]
      };
    },
    () => {
      const [b, c] = [R(3, 15) * 2, R(3, 15) * 2];
      return {
        p: t`Tam giác $ABC$ có $AB = ${c}\text{ cm}$, $AC = ${b}\text{ cm}$ và $\widehat{A} = 30^\circ$. Tính diện tích tam giác $ABC$ ($\text{cm}^2$).`,
        a: (b * c) / 4,
        unit: CM2,
        s: [
          t`Kẻ đường cao $CH$ xuống $AB$: $CH = AC \cdot \sin 30^\circ = ${b} \cdot \frac{1}{2} = ${b / 2}\text{ cm}$.`,
          t`Diện tích: $\frac{1}{2} \cdot AB \cdot CH = \frac{1}{2} \cdot ${c} \cdot ${b / 2} = ${(b * c) / 4}\text{ cm}^2$.`
        ],
        key: b / 2,
        hint: "Kẻ đường cao từ C và tính nó bằng tỉ số sin.",
        w: [[(b * c) / 2, "Tam giác không vuông tại A, phải nhân thêm sin 30°."], [b * c, "Bạn quên cả chia 2 lẫn nhân sin 30°."]]
      };
    },
    () => {
      const [u, v] = pick([[2, 3], [3, 6], [2, 2], [1, 3], [1, 4], [2, 6], [1, 2], [4, 4], [3, 3]] as const);
      const g = gcd(u * v, u + v);
      const BC = ((u + v) / g) * R(2, 12);
      const h = (BC * u * v) / (u + v);
      return {
        p: t`Tam giác nhọn $ABC$ có $BC = ${BC}\text{ cm}$, $\tan B = ${u}$, $\tan C = ${v}$. Tính độ dài đường cao $AH$ (cm).`,
        a: h,
        unit: CM,
        s: [
          t`$HB = \frac{AH}{\tan B} = \frac{AH}{${u}}$ và $HC = \frac{AH}{\tan C} = \frac{AH}{${v}}$.`,
          t`$HB + HC = BC$ nên $AH \cdot \left(\frac{1}{${u}} + \frac{1}{${v}}\right) = ${BC}$.`,
          t`Suy ra $AH = ${BC} \cdot \frac{${u * v}}{${u + v}} = ${h}\text{ cm}$.`
        ],
        key: `${u * v}/${u + v}`,
        hint: "Tính HB và HC theo AH rồi dùng HB + HC = BC.",
        w: [[BC * u, t`$\tan B$ liên hệ $AH$ với $HB$, không phải với cả cạnh $BC$.`], [BC * (u + v), "Phải cộng HB và HC, không cộng hai giá trị tang."]]
      };
    }
  ],
  "g9-c5": [
    () => {
      const x = until(() => R(15, 85), (v) => v !== 60);
      return {
        p: t`Góc nội tiếp $\widehat{ACB} = ${x}^\circ$ của đường tròn $(O)$ chắn cung nhỏ $AB$. Tính số đo cung nhỏ $AB$.`,
        a: 2 * x,
        unit: DEG,
        s: [t`Góc nội tiếp bằng nửa số đo cung bị chắn.`, t`Số đo cung nhỏ $AB$ là $2 \cdot ${x}^\circ = ${2 * x}^\circ$.`],
        key: t`2 \cdot ${x}`,
        hint: "Góc nội tiếp bằng nửa số đo cung bị chắn.",
        w: [[x, "Cung bằng số đo của góc ở tâm. Góc nội tiếp chỉ bằng một nửa."], [180 - x, "Góc nội tiếp và cung bị chắn không bù nhau."]]
      };
    },
    () => {
      const [d, half, r] = rightTriangle();
      return {
        p: t`Cho đường tròn $(O; ${r}\text{ cm})$ và dây $AB$ cách tâm $O$ một khoảng $${d}\text{ cm}$. Tính độ dài dây $AB$ (cm).`,
        a: 2 * half,
        unit: CM,
        s: [t`Kẻ $OH \perp AB$ thì $H$ là trung điểm $AB$ và $OH = ${d}\text{ cm}$.`, t`$HA = \sqrt{${r}^2 - ${d}^2} = ${half}\text{ cm}$, nên $AB = 2 \cdot ${half} = ${2 * half}\text{ cm}$.`],
        key: half,
        hint: "Đường kính vuông góc với dây thì đi qua trung điểm của dây.",
        w: [[half, "Đó mới là nửa dây."], [2 * r, "Đó là đường kính, chỉ đúng khi dây đi qua tâm."]]
      };
    },
    () => {
      const [r, n] = until(() => [R(3, 18), pick([30, 40, 45, 60, 72, 90, 120, 135, 144, 150])] as const, ([u, v]) => (u * u * v) % 360 === 0);
      const k = (r * r * n) / 360;
      return {
        p: t`Hình quạt tròn có bán kính $${r}\text{ cm}$ và góc ở tâm $${n}^\circ$ có diện tích là $k\pi\text{ cm}^2$. Tìm $k$.`,
        a: k,
        show: t`$k = ${k}$`,
        s: [t`Diện tích hình quạt: $S = \frac{n}{360} \cdot \pi R^2$.`, t`$S = \frac{${n}}{360} \cdot ${r * r}\pi = ${k}\pi$, nên $k = ${k}$.`],
        key: r * r,
        hint: "Hình quạt là n/360 của cả hình tròn.",
        w: [[(r * n) / 180, "Đó là công thức độ dài cung, không phải diện tích."], [r * r, "Đó là cả hình tròn. Hình quạt chỉ là một phần."]]
      };
    },
    () => {
      const [a, b, c] = rightTriangle();
      const k = R(1, 3);
      const r = ((a + b - c) * k) / 2;
      return {
        p: t`Tam giác $ABC$ vuông tại $A$ có $AB = ${a * k}\text{ cm}$, $AC = ${b * k}\text{ cm}$. Tính bán kính đường tròn nội tiếp tam giác $ABC$ (cm).`,
        a: r,
        unit: CM,
        s: [
          t`$BC = \sqrt{${a * k}^2 + ${b * k}^2} = ${c * k}\text{ cm}$.`,
          t`Hai đoạn tiếp tuyến kẻ từ $A$ bằng $r$, nên $BC = (AB - r) + (AC - r)$.`,
          t`$r = \frac{AB + AC - BC}{2} = \frac{${a * k} + ${b * k} - ${c * k}}{2} = ${r}\text{ cm}$.`
        ],
        key: c * k,
        hint: "Dùng tính chất hai tiếp tuyến cắt nhau kẻ từ mỗi đỉnh.",
        w: [[2 * r, "Bạn quên chia 2."], [(c * k) / 2, "Đó là bán kính đường tròn ngoại tiếp."]]
      };
    }
  ]
};
