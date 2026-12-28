import { Chapter, Grade } from "../types";
import { GRADE7_EXTRA_EXAMPLES } from "./grade7Examples";

export const CURRICULUM_CHAPTERS: Chapter[] = [
  // ==================== LỚP 6 ====================
  {
    id: "g6-c1",
    grade: 6,
    order: 1,
    title: "Tập hợp & Số tự nhiên",
    subtitle: "Tập hợp, lũy thừa, thứ tự thực hiện phép tính, chia hết, ƯCLN & BCNN",
    strand: "Số & Đại số",
    estimatedMinutes: 35,
    summaryPoints: [
      "Tập hợp số tự nhiên $\\mathbb{N} = \\{0; 1; 2; 3; \\dots\\}$ và $\\mathbb{N}^* = \\{1; 2; 3; \\dots\\}$.",
      "Lũy thừa bậc $n$ của $a$: $a^n = \\underbrace{a \\cdot a \\cdots a}_{n \\text{ thừa số}}$, quy ước $a^0 = 1$ ($a \\neq 0$).",
      "Thứ tự thực hiện phép tính: Ngoặc $() \\to [] \\to \\{\\}$; Lũy thừa $\\to$ Nhân, chia $\\to$ Cộng, trừ.",
      "Số nguyên tố là số tự nhiên lớn hơn $1$ chỉ có hai ước là $1$ và chính nó. Phân tích ra thừa số nguyên tố giúp tìm nhanh ƯCLN và BCNN."
    ],
    keyFormulas: [
      { name: "Nhân hai lũy thừa cùng cơ số", latex: "a^m \\cdot a^n = a^{m+n}" },
      { name: "Chia hai lũy thừa cùng cơ số", latex: "a^m : a^n = a^{m-n} \\quad (a \\neq 0, m \\ge n)" },
      { name: "Liên hệ ƯCLN và BCNN", latex: "a \\cdot b = \\text{ƯCLN}(a,b) \\cdot \\text{BCNN}(a,b)" }
    ],
    diagramId: "number-line",
    workedExamples: [
      {
        title: "Tính giá trị biểu thức có lũy thừa",
        problem: "Tính giá trị biểu thức $A = 2^3 \\cdot 5 - 3^2 \\cdot 2 + 12 : 4$.",
        steps: [
          "Tính các lũy thừa trước: $2^3 = 8$ và $3^2 = 9$.",
          "Thực hiện phép nhân, chia: $8 \\cdot 5 = 40$, $9 \\cdot 2 = 18$, $12 : 4 = 3$.",
          "Thực hiện cộng, trừ từ trái sang phải: $A = 40 - 18 + 3 = 25$."
        ],
        answer: "$A = 25$"
      },
      {
        title: "Tìm ƯCLN và BCNN của hai số",
        problem: "Tìm $\\text{ƯCLN}(36, 48)$ và $\\text{BCNN}(36, 48)$.",
        steps: [
          "Phân tích ra thừa số nguyên tố: $36 = 2^2 \\cdot 3^2$ và $48 = 2^4 \\cdot 3$.",
          "ƯCLN lấy thừa số nguyên tố chung với số mũ nhỏ nhất: $\\text{ƯCLN}(36,48) = 2^2 \\cdot 3 = 12$.",
          "BCNN lấy tất cả thừa số nguyên tố chung và riêng với số mũ lớn nhất: $\\text{BCNN}(36,48) = 2^4 \\cdot 3^2 = 144$."
        ],
        answer: "$\\text{ƯCLN} = 12$, $\\text{BCNN} = 144$"
      }
    ]
  },
  {
    id: "g6-c2",
    grade: 6,
    order: 2,
    title: "Số nguyên",
    subtitle: "Số nguyên âm, trục số, cộng trừ nhân chia số nguyên, quy tắc dấu ngoặc",
    strand: "Số & Đại số",
    estimatedMinutes: 30,
    summaryPoints: [
      "Tập hợp số nguyên $\\mathbb{Z} = \\{\\dots; -3; -2; -1; 0; 1; 2; 3; \\dots\\}$.",
      "Hai số đối nhau có tổng bằng $0$: $a + (-a) = 0$.",
      "Quy tắc dấu ngoặc: Bỏ ngoặc có dấu $+$ giữ nguyên dấu; bỏ ngoặc có dấu $-$ phải đổi dấu tất cả các số hạng bên trong.",
      "Nhân hai số nguyên cùng dấu ra số dương, khác dấu ra số âm."
    ],
    keyFormulas: [
      { name: "Phép trừ số nguyên", latex: "a - b = a + (-b)" },
      { name: "Quy tắc dấu ngoặc âm", latex: "-(a + b - c) = -a - b + c" },
      { name: "Tính chất phân phối", latex: "a(b + c) = ab + ac" }
    ],
    diagramId: "number-line",
    workedExamples: [
      {
        title: "Tính nhanh bằng quy tắc dấu ngoặc",
        problem: "Tính hợp lý $B = (-37) + 145 - (45 - 37)$.",
        steps: [
          "Bỏ dấu ngoặc có dấu $-$ đằng trước: $B = -37 + 145 - 45 + 37$.",
          "Nhóm các số đối nhau và số tròn chục: $B = (-37 + 37) + (145 - 45)$.",
          "Tính kết quả: $B = 0 + 100 = 100$."
        ],
        answer: "$B = 100$"
      },
      {
        title: "Tìm x với số nguyên",
        problem: "Tìm số nguyên $x$ biết $2x - (-15) = 9$.",
        steps: [
          "Đổi phép trừ thành cộng số đối: $2x + 15 = 9$.",
          "Chuyển vế: $2x = 9 - 15 = -6$.",
          "Chia cả hai vế cho $2$: $x = -3$."
        ],
        answer: "$x = -3$"
      }
    ]
  },
  {
    id: "g6-c3",
    grade: 6,
    order: 3,
    title: "Phân số & Số thập phân",
    subtitle: "So sánh, quy đồng, 4 phép tính phân số, số thập phân và tỉ số phần trăm",
    strand: "Số & Đại số",
    estimatedMinutes: 40,
    summaryPoints: [
      "Hai phân số $\\frac{a}{b} = \\frac{c}{d}$ khi và chỉ khi $a \\cdot d = b \\cdot c$ ($b, d \\neq 0$).",
      "Muốn chia một phân số cho một phân số khác $0$, ta nhân với phân số nghịch đảo của số chia.",
      "Giá trị phân số $\\frac{m}{n}$ của số $a$ là $a \\cdot \\frac{m}{n}$.",
      "Tỉ số phần trăm của $a$ và $b$ là $\\frac{a}{b} \\cdot 100\\%$."
    ],
    keyFormulas: [
      { name: "Cộng hai phân số", latex: "\\frac{a}{b} + \\frac{c}{d} = \\frac{ad + bc}{bd}" },
      { name: "Chia hai phân số", latex: "\\frac{a}{b} : \\frac{c}{d} = \\frac{a}{b} \\cdot \\frac{d}{c}" },
      { name: "Tìm tỉ số phần trăm", latex: "P = \\frac{a}{b} \\cdot 100\\%" }
    ],
    workedExamples: [
      {
        title: "Tính giá trị biểu thức phân số",
        problem: "Tính $C = \\frac{3}{4} \\cdot \\frac{5}{7} + \\frac{3}{4} \\cdot \\frac{2}{7} - \\frac{1}{4}$.",
        steps: [
          "Đặt nhân tử chung $\\frac{3}{4}$: $C = \\frac{3}{4} \\cdot \\left(\\frac{5}{7} + \\frac{2}{7}\\right) - \\frac{1}{4}$.",
          "Tính trong ngoặc: $\\frac{5}{7} + \\frac{2}{7} = 1$.",
          "Suy ra $C = \\frac{3}{4} \\cdot 1 - \\frac{1}{4} = \\frac{2}{4} = \\frac{1}{2}$."
        ],
        answer: "$C = \\frac{1}{2}$"
      },
      {
        title: "Bài toán tỉ số phần trăm thực tế",
        problem: "Một chiếc ba lô giá $250\\,000$ đồng được giảm giá $20\\%$. Hỏi giá sau khi giảm là bao nhiêu?",
        steps: [
          "Số tiền được giảm là: $250\\,000 \\cdot 20\\% = 50\\,000$ (đồng).",
          "Giá sau khi giảm là: $250\\,000 - 50\\,000 = 200\\,000$ (đồng)."
        ],
        answer: "$200\\,000$ đồng"
      }
    ]
  },
  {
    id: "g6-c4",
    grade: 6,
    order: 4,
    title: "Hình học trực quan & Hình học phẳng",
    subtitle: "Chu vi, diện tích tứ giác đặc biệt, điểm, đường thẳng, tia, trung điểm, góc",
    strand: "Hình học & Đo lường",
    estimatedMinutes: 35,
    summaryPoints: [
      "Nếu điểm $M$ nằm giữa $A$ và $B$ và $MA = MB$ thì $M$ là trung điểm của đoạn thẳng $AB$: $MA = MB = \\frac{AB}{2}$.",
      "Góc nhọn ($0^\\circ < \\alpha < 90^\\circ$), góc vuông ($90^\\circ$), góc tù ($90^\\circ < \\alpha < 180^\\circ$), góc bẹt ($180^\\circ$).",
      "Hình bình hành, hình thoi, hình thang cân có các công thức tính chu vi và diện tích quen thuộc ứng dụng cao trong thực tế."
    ],
    keyFormulas: [
      { name: "Diện tích hình thang", latex: "S = \\frac{(a + b) \\cdot h}{2}" },
      { name: "Diện tích hình thoi", latex: "S = \\frac{d_1 \\cdot d_2}{2}" },
      { name: "Trung điểm đoạn thẳng", latex: "MA = MB = \\frac{AB}{2}" }
    ],
    diagramId: "geometry-basic",
    workedExamples: [
      {
        title: "Tính độ dài đoạn thẳng với trung điểm",
        problem: "Trên tia $Ox$ lấy hai điểm $A, B$ sao cho $OA = 4\\text{ cm}$, $OB = 10\\text{ cm}$. Gọi $M$ là trung điểm của $AB$. Tính $OM$.",
        steps: [
          "Vì $OA < OB$ ($4 < 10$) nên $A$ nằm giữa $O$ và $B$.",
          "Độ dài đoạn $AB = OB - OA = 10 - 4 = 6\\text{ cm}$.",
          "Vì $M$ là trung điểm $AB$ nên $AM = \\frac{AB}{2} = 3\\text{ cm}$.",
          "Do $A$ nằm giữa $O$ và $M$ nên $OM = OA + AM = 4 + 3 = 7\\text{ cm}$."
        ],
        answer: "$OM = 7\\text{ cm}$"
      },
      {
        title: "Tính diện tích hình thang",
        problem: "Một mảnh vườn hình thang có hai đáy $12\\text{ m}$ và $18\\text{ m}$, chiều cao $8\\text{ m}$. Tính diện tích mảnh vườn.",
        steps: [
          "Áp dụng công thức diện tích hình thang $S = \\frac{(a+b) \\cdot h}{2}$.",
          "Thay số: $S = \\frac{(12 + 18) \\cdot 8}{2} = 30 \\cdot 4 = 120\\text{ m}^2$."
        ],
        answer: "$120\\text{ m}^2$"
      }
    ]
  },
  {
    id: "g6-c5",
    grade: 6,
    order: 5,
    title: "Thống kê & Xác suất thực nghiệm",
    subtitle: "Thu thập dữ liệu, biểu đồ cột, xác suất thực nghiệm của sự kiện",
    strand: "Thống kê & Xác suất",
    estimatedMinutes: 25,
    summaryPoints: [
      "Dữ liệu được biểu diễn qua bảng thống kê, biểu đồ tranh, biểu đồ cột và biểu đồ cột kép.",
      "Xác suất thực nghiệm xuất hiện sự kiện $A$ sau $n$ lần thử là tỉ số giữa số lần $k$ sự kiện $A$ xảy ra và tổng số lần thử $n$."
    ],
    keyFormulas: [
      { name: "Xác suất thực nghiệm", latex: "P(A) = \\frac{k}{n}" }
    ],
    workedExamples: [
      {
        title: "Tính xác suất thực nghiệm khi tung đồng xu",
        problem: "Tung một đồng xu $50$ lần thấy có $28$ lần xuất hiện mặt Ngửa. Tính xác suất thực nghiệm xuất hiện mặt Sấp.",
        steps: [
          "Số lần xuất hiện mặt Sấp là: $50 - 28 = 22$ lần.",
          "Xác suất thực nghiệm xuất hiện mặt Sấp là: $P = \\frac{22}{50} = \\frac{11}{25} = 0,44$."
        ],
        answer: "$0,44$ (hay $44\\%$)"
      },
      {
        title: "Tính điểm trung bình từ bảng thống kê",
        problem: "Điểm kiểm tra Toán của 5 bạn lần lượt là $7; 8; 9; 8; 10$. Tính điểm trung bình.",
        steps: [
          "Tổng điểm của 5 bạn: $7 + 8 + 9 + 8 + 10 = 42$.",
          "Điểm trung bình: $42 : 5 = 8,4$."
        ],
        answer: "$8,4$"
      }
    ]
  },

  // ==================== LỚP 7 ====================
  {
    id: "g7-c1",
    grade: 7,
    order: 1,
    title: "Số hữu tỉ & Số thực",
    subtitle: "Tập Q, lũy thừa số hữu tỉ, căn bậc hai số học, số vô tỉ, giá trị tuyệt đối",
    strand: "Số & Đại số",
    estimatedMinutes: 35,
    summaryPoints: [
      "Số hữu tỉ viết được dưới dạng $\\frac{a}{b}$ ($a,b \\in \\mathbb{Z}, b \\neq 0$).",
      "Căn bậc hai số học của số không âm $a$ là số không âm $x$ sao cho $x^2 = a$, kí hiệu $\\sqrt{a}$.",
      "Giá trị tuyệt đối của số thực $x$: $|x| = x$ nếu $x \\ge 0$, $|x| = -x$ nếu $x < 0$."
    ],
    keyFormulas: [
      { name: "Lũy thừa của lũy thừa", latex: "(x^m)^n = x^{m \\cdot n}" },
      { name: "Lũy thừa của tích", latex: "(x \\cdot y)^n = x^n \\cdot y^n" },
      { name: "Giá trị tuyệt đối", latex: "|x| \\ge 0, \\quad |-x| = |x|" }
    ],
    workedExamples: [
      {
        title: "Tìm x chứa giá trị tuyệt đối",
        problem: "Tìm $x$ biết $|x - \\frac{1}{2}| = \\frac{3}{2}$.",
        steps: [
          "Trường hợp 1: $x - \\frac{1}{2} = \\frac{3}{2} \\Rightarrow x = 2$.",
          "Trường hợp 2: $x - \\frac{1}{2} = -\\frac{3}{2} \\Rightarrow x = -1$."
        ],
        answer: "$x \\in \\{2; -1\\}$"
      },
      {
        title: "Tính giá trị biểu thức có căn bậc hai",
        problem: "Tính $M = \\sqrt{49} + 2\\sqrt{16} - \\left(-\\frac{1}{2}\\right)^2 \\cdot 4$.",
        steps: [
          "Tính từng hạng tử: $\\sqrt{49} = 7$, $\\sqrt{16} = 4$, $(-\\frac{1}{2})^2 = \\frac{1}{4}$.",
          "Thay vào: $M = 7 + 2 \\cdot 4 - \\frac{1}{4} \\cdot 4 = 7 + 8 - 1 = 14$."
        ],
        answer: "$M = 14$"
      }
    ]
  },
  {
    id: "g7-c2",
    grade: 7,
    order: 2,
    title: "Tỉ lệ thức & Đại lượng tỉ lệ",
    subtitle: "Tính chất dãy tỉ số bằng nhau, đại lượng tỉ lệ thuận & tỉ lệ nghịch",
    strand: "Số & Đại số",
    estimatedMinutes: 35,
    summaryPoints: [
      "Tỉ lệ thức $\\frac{a}{b} = \\frac{c}{d} \\Rightarrow ad = bc$.",
      "Tính chất dãy tỉ số bằng nhau: $\\frac{a}{b} = \\frac{c}{d} = \\frac{a+c}{b+d} = \\frac{a-c}{b-d}$.",
      "Tỉ lệ thuận: $y = kx$ ($k \\neq 0$). Tỉ lệ nghịch: $y = \\frac{a}{x}$ hay $xy = a$ ($a \\neq 0$)."
    ],
    keyFormulas: [
      { name: "Dãy tỉ số bằng nhau", latex: "\\frac{x}{a} = \\frac{y}{b} = \\frac{x + y}{a + b}" },
      { name: "Tỉ lệ thuận", latex: "\\frac{y_1}{x_1} = \\frac{y_2}{x_2} = k" },
      { name: "Tỉ lệ nghịch", latex: "x_1 y_1 = x_2 y_2 = a" }
    ],
    workedExamples: [
      {
        title: "Áp dụng tính chất dãy tỉ số bằng nhau",
        problem: "Tìm hai số $x, y$ biết $\\frac{x}{3} = \\frac{y}{5}$ và $x + y = 32$.",
        steps: [
          "Áp dụng tính chất dãy tỉ số bằng nhau: $\\frac{x}{3} = \\frac{y}{5} = \\frac{x+y}{3+5} = \\frac{32}{8} = 4$.",
          "Suy ra $x = 3 \\cdot 4 = 12$ và $y = 5 \\cdot 4 = 20$."
        ],
        answer: "$x = 12, y = 20$"
      },
      {
        title: "Bài toán đại lượng tỉ lệ nghịch",
        problem: "6 công nhân hoàn thành một công việc trong 10 ngày. Hỏi 15 công nhân (cùng năng suất) làm xong công việc đó trong mấy ngày?",
        steps: [
          "Số công nhân và số ngày hoàn thành là hai đại lượng tỉ lệ nghịch.",
          "Gọi $x$ là số ngày cần tìm: $15 \\cdot x = 6 \\cdot 10 = 60$.",
          "Suy ra $x = 60 : 15 = 4$ (ngày)."
        ],
        answer: "$4$ ngày"
      }
    ]
  },
  {
    id: "g7-c3",
    grade: 7,
    order: 3,
    title: "Biểu thức đại số & Đa thức một biến",
    subtitle: "Đơn thức, đa thức một biến, bậc, nghiệm, cộng trừ nhân chia đa thức",
    strand: "Số & Đại số",
    estimatedMinutes: 40,
    summaryPoints: [
      "Bậc của đa thức một biến (khác đa thức không, đã thu gọn) là số mũ lớn nhất của biến trong đa thức đó.",
      "Số $a$ là nghiệm của đa thức $P(x)$ nếu $P(a) = 0$.",
      "Nhân đa thức với đa thức: nhân mỗi hạng tử của đa thức này với từng hạng tử của đa thức kia rồi cộng các tích."
    ],
    keyFormulas: [
      { name: "Nghiệm của đa thức", latex: "P(a) = 0 \\Leftrightarrow a \\text{ là nghiệm của } P(x)" },
      { name: "Nhân hai đa thức", latex: "(A + B)(C + D) = AC + AD + BC + BD" }
    ],
    workedExamples: [
      {
        title: "Tìm nghiệm của đa thức bậc nhất",
        problem: "Tìm nghiệm của đa thức $P(x) = 3x - 12$.",
        steps: [
          "Cho $P(x) = 0 \\Rightarrow 3x - 12 = 0$.",
          "Chuyển vế: $3x = 12 \\Rightarrow x = 4$."
        ],
        answer: "$x = 4$"
      },
      {
        title: "Cộng hai đa thức một biến",
        problem: "Cho $A(x) = 2x^2 - 3x + 5$ và $B(x) = x^2 + 3x - 2$. Tính $A(x) + B(x)$.",
        steps: [
          "Nhóm các hạng tử đồng dạng: $(2x^2 + x^2) + (-3x + 3x) + (5 - 2)$.",
          "Thu gọn: $3x^2 + 3$."
        ],
        answer: "$3x^2 + 3$"
      }
    ]
  },
  {
    id: "g7-c4",
    grade: 7,
    order: 4,
    title: "Góc & Đường thẳng song song",
    subtitle: "Góc kề bù, đối đỉnh, tia phân giác, dấu hiệu nhận biết hai đường thẳng song song",
    strand: "Hình học & Đo lường",
    estimatedMinutes: 35,
    summaryPoints: [
      "Hai góc kề bù có tổng số đo bằng $180^\\circ$. Hai góc đối đỉnh thì bằng nhau.",
      "Nếu một đường thẳng cắt hai đường thẳng song song thì: hai góc so le trong bằng nhau, hai góc đồng vị bằng nhau, hai góc trong cùng phía bù nhau.",
      "Tiên đề Euclid: Qua một điểm ở ngoài một đường thẳng chỉ có một đường thẳng song song với đường thẳng đó."
    ],
    keyFormulas: [
      { name: "Hai góc kề bù", latex: "\\widehat{xOy} + \\widehat{yOz} = 180^\\circ" },
      { name: "Hai góc trong cùng phía (a // b)", latex: "\\widehat{A_1} + \\widehat{B_2} = 180^\\circ" }
    ],
    diagramId: "parallel-lines",
    workedExamples: [
      {
        title: "Tính góc tạo bởi hai đường thẳng song song",
        problem: "Cho hai đường thẳng $a // b$, đường thẳng $c$ cắt $a$ tại $A$, cắt $b$ tại $B$. Biết một góc tạo thành ở $A$ bằng $65^\\circ$. Tính góc trong cùng phía với nó ở $B$.",
        steps: [
          "Vì $a // b$ nên hai góc trong cùng phía bù nhau (tổng bằng $180^\\circ$).",
          "Số đo góc cần tìm là: $180^\\circ - 65^\\circ = 115^\\circ$."
        ],
        answer: "$115^\\circ$"
      },
      {
        title: "Tia phân giác của góc",
        problem: "Cho $\\widehat{xOy} = 110^\\circ$, tia $Oz$ là tia phân giác của $\\widehat{xOy}$. Tính $\\widehat{xOz}$.",
        steps: [
          "Tia phân giác chia góc thành hai phần bằng nhau.",
          "$\\widehat{xOz} = \\frac{110^\\circ}{2} = 55^\\circ$."
        ],
        answer: "$55^\\circ$"
      }
    ]
  },
  {
    id: "g7-c5",
    grade: 7,
    order: 5,
    title: "Tam giác & Các đường đồng quy",
    subtitle: "Tổng 3 góc tam giác, 3 trường hợp bằng nhau (c.c.c, c.g.c, g.c.g), tam giác cân, trọng tâm",
    strand: "Hình học & Đo lường",
    estimatedMinutes: 40,
    summaryPoints: [
      "Tổng ba góc trong một tam giác bằng $180^\\circ$. Góc ngoài của tam giác bằng tổng hai góc trong không kề với nó.",
      "Ba trường hợp bằng nhau của tam giác: c.c.c, c.g.c, g.c.g.",
      "Trong tam giác cân, hai góc ở đáy bằng nhau. Trọng tâm $G$ cách mỗi đỉnh một khoảng bằng $\\frac{2}{3}$ độ dài đường trung tuyến đi qua đỉnh ấy."
    ],
    keyFormulas: [
      { name: "Tổng ba góc tam giác", latex: "\\widehat{A} + \\widehat{B} + \\widehat{C} = 180^\\circ" },
      { name: "Bất đẳng thức tam giác", latex: "|b - c| < a < b + c" },
      { name: "Tính chất trọng tâm G", latex: "AG = \\frac{2}{3} AM" }
    ],
    diagramId: "triangle-basic",
    workedExamples: [
      {
        title: "Tính góc trong tam giác cân",
        problem: "Cho $\\triangle ABC$ cân tại $A$ có $\\widehat{A} = 40^\\circ$. Tính $\\widehat{B}$ và $\\widehat{C}$.",
        steps: [
          "Vì $\\triangle ABC$ cân tại $A$ nên $\\widehat{B} = \\widehat{C}$.",
          "Ta có $\\widehat{A} + \\widehat{B} + \\widehat{C} = 180^\\circ \\Rightarrow 2\\widehat{B} = 180^\\circ - 40^\\circ = 140^\\circ$.",
          "Suy ra $\\widehat{B} = \\widehat{C} = 70^\\circ$."
        ],
        answer: "$\\widehat{B} = \\widehat{C} = 70^\\circ$"
      },
      {
        title: "Áp dụng tính chất trọng tâm",
        problem: "Cho $\\triangle ABC$ có đường trung tuyến $AM = 12\\text{ cm}$ và trọng tâm $G$. Tính $AG$ và $GM$.",
        steps: [
          "Theo tính chất trọng tâm: $AG = \\frac{2}{3} AM = \\frac{2}{3} \\cdot 12 = 8\\text{ cm}$.",
          "Suy ra $GM = AM - AG = 12 - 8 = 4\\text{ cm}$."
        ],
        answer: "$AG = 8\\text{ cm}, GM = 4\\text{ cm}$"
      }
    ]
  },

  // ==================== LỚP 8 ====================
  {
    id: "g8-c1",
    grade: 8,
    order: 1,
    title: "Đa thức nhiều biến & Hằng đẳng thức đáng nhớ",
    subtitle: "7 hằng đẳng thức đáng nhớ và phân tích đa thức thành nhân tử",
    strand: "Số & Đại số",
    estimatedMinutes: 45,
    summaryPoints: [
      "7 hằng đẳng thức đáng nhớ là nền tảng xuyên suốt đại số THCS và THPT.",
      "Các phương pháp phân tích đa thức thành nhân tử: Đặt nhân tử chung, dùng hằng đẳng thức, nhóm hạng tử, tách hạng tử."
    ],
    keyFormulas: [
      { name: "Bình phương của một tổng / hiệu", latex: "(A \\pm B)^2 = A^2 \\pm 2AB + B^2" },
      { name: "Hiệu hai bình phương", latex: "A^2 - B^2 = (A - B)(A + B)" },
      { name: "Tổng / Hiệu hai lập phương", latex: "A^3 \\pm B^3 = (A \\pm B)(A^2 \\mp AB + B^2)" }
    ],
    workedExamples: [
      {
        title: "Tính nhanh nhờ hằng đẳng thức",
        problem: "Tính nhanh $99^2 - 1$.",
        steps: [
          "Áp dụng hiệu hai bình phương: $99^2 - 1^2 = (99 - 1)(99 + 1)$.",
          "Tính tích: $98 \\cdot 100 = 9800$."
        ],
        answer: "$9800$"
      },
      {
        title: "Phân tích đa thức thành nhân tử",
        problem: "Phân tích đa thức $P = x^2 - 6x + 9 - y^2$ thành nhân tử.",
        steps: [
          "Nhóm ba hạng tử đầu thành bình phương một hiệu: $(x - 3)^2 - y^2$.",
          "Áp dụng hiệu hai bình phương: $(x - 3 - y)(x - 3 + y)$."
        ],
        answer: "$(x - 3 - y)(x - 3 + y)$"
      }
    ]
  },
  {
    id: "g8-c2",
    grade: 8,
    order: 2,
    title: "Phân thức đại số",
    subtitle: "Điều kiện xác định, rút gọn, quy đồng, cộng trừ nhân chia phân thức",
    strand: "Số & Đại số",
    estimatedMinutes: 40,
    summaryPoints: [
      "Phân thức $\\frac{A}{B}$ xác định khi mẫu thức $B \\neq 0$.",
      "Rút gọn phân thức bằng cách phân tích tử và mẫu thành nhân tử rồi chia cả tử và mẫu cho nhân tử chung."
    ],
    keyFormulas: [
      { name: "Tính chất cơ bản phân thức", latex: "\\frac{A}{B} = \\frac{A \\cdot M}{B \\cdot M} \\quad (M \\neq 0)" },
      { name: "Chia hai phân thức", latex: "\\frac{A}{B} : \\frac{C}{D} = \\frac{A}{B} \\cdot \\frac{D}{C}" }
    ],
    workedExamples: [
      {
        title: "Rút gọn phân thức đại số",
        problem: "Rút gọn phân thức $Q = \\frac{x^2 - 9}{x^2 + 6x + 9}$ với $x \\neq -3$.",
        steps: [
          "Phân tích tử: $x^2 - 9 = (x - 3)(x + 3)$.",
          "Phân tích mẫu: $x^2 + 6x + 9 = (x + 3)^2$.",
          "Chia cả tử và mẫu cho $(x + 3)$: $Q = \\frac{x - 3}{x + 3}$."
        ],
        answer: "$Q = \\frac{x - 3}{x + 3}$"
      },
      {
        title: "Tìm điều kiện xác định",
        problem: "Tìm điều kiện xác định của phân thức $\\frac{2x + 1}{x^2 - 4}$.",
        steps: [
          "Phân thức xác định khi mẫu khác $0$: $x^2 - 4 \\neq 0$.",
          "Phân tích: $(x - 2)(x + 2) \\neq 0 \\Leftrightarrow x \\neq 2$ và $x \\neq -2$."
        ],
        answer: "$x \\neq \\pm 2$"
      }
    ]
  },
  {
    id: "g8-c3",
    grade: 8,
    order: 3,
    title: "Hàm số bậc nhất & Phương trình bậc nhất",
    subtitle: "Đồ thị y = ax + b, hệ số góc, giải phương trình bậc nhất & giải bài toán bằng cách lập phương trình",
    strand: "Số & Đại số",
    estimatedMinutes: 45,
    summaryPoints: [
      "Hàm số bậc nhất $y = ax + b$ ($a \\neq 0$) có đồ thị là đường thẳng cắt trục tung tại $(0; b)$, có hệ số góc là $a$.",
      "Hai đường thẳng $y = ax + b$ và $y = a'x + b'$ song song khi $a = a', b \\neq b'$; cắt nhau khi $a \\neq a'$.",
      "Phương trình bậc nhất một ẩn $ax + b = 0$ ($a \\neq 0$) có nghiệm duy nhất $x = -\\frac{b}{a}$."
    ],
    keyFormulas: [
      { name: "Hàm số bậc nhất", latex: "y = ax + b \\quad (a \\neq 0)" },
      { name: "Nghiệm phương trình bậc nhất", latex: "ax + b = 0 \\Leftrightarrow x = -\\frac{b}{a}" }
    ],
    diagramId: "linear-graph",
    workedExamples: [
      {
        title: "Tìm giao điểm với hai trục tọa độ",
        problem: "Tìm tọa độ giao điểm của đường thẳng $y = 2x - 4$ với trục $Ox$ và $Oy$.",
        steps: [
          "Giao với $Oy$ (cho $x = 0$): $y = -4 \\Rightarrow B(0; -4)$.",
          "Giao với $Ox$ (cho $y = 0$): $2x - 4 = 0 \\Rightarrow x = 2 \\Rightarrow A(2; 0)$."
        ],
        answer: "$A(2; 0)$ và $B(0; -4)$"
      },
      {
        title: "Giải bài toán bằng cách lập phương trình",
        problem: "Một ô tô đi từ A đến B với vận tốc $50\\text{ km/h}$, lúc về đi với vận tốc $60\\text{ km/h}$ nên thời gian về ít hơn thời gian đi $30$ phút. Tính quãng đường AB.",
        steps: [
          "Đổi $30$ phút $= 0,5$ giờ. Gọi quãng đường $AB$ là $x$ ($x > 0$, km).",
          "Thời gian đi là $\\frac{x}{50}$, thời gian về là $\\frac{x}{60}$.",
          "Lập phương trình: $\\frac{x}{50} - \\frac{x}{60} = 0,5 \\Leftrightarrow \\frac{x}{300} = 0,5 \\Leftrightarrow x = 150$."
        ],
        answer: "$150\\text{ km}$"
      }
    ]
  },
  {
    id: "g8-c4",
    grade: 8,
    order: 4,
    title: "Tứ giác & Định lý Thalès",
    subtitle: "Hình bình hành, chữ nhật, thoi, vuông, định lý Thalès thuận & đảo, đường trung bình",
    strand: "Hình học & Đo lường",
    estimatedMinutes: 45,
    summaryPoints: [
      "Tổng 4 góc của một tứ giác bằng $360^\\circ$.",
      "Định lý Thalès: Nếu một đường thẳng song song với một cạnh của tam giác và cắt hai cạnh còn lại thì nó định ra trên hai cạnh đó những đoạn thẳng tương ứng tỉ lệ.",
      "Đường trung bình của tam giác song song với cạnh thứ ba và bằng nửa cạnh ấy."
    ],
    keyFormulas: [
      { name: "Định lý Thalès (MN // BC)", latex: "\\frac{AM}{AB} = \\frac{AN}{AC} = \\frac{MN}{BC}" },
      { name: "Đường trung bình tam giác", latex: "MN = \\frac{1}{2} BC" }
    ],
    diagramId: "thales",
    workedExamples: [
      {
        title: "Áp dụng định lý Thalès tính độ dài",
        problem: "Cho $\\triangle ABC$ có $MN // BC$ ($M \\in AB, N \\in AC$). Biết $AM = 4\\text{ cm}, MB = 6\\text{ cm}, AN = 6\\text{ cm}$. Tính $NC$.",
        steps: [
          "Theo định lý Thalès: $\\frac{AM}{MB} = \\frac{AN}{NC}$.",
          "Thay số: $\\frac{4}{6} = \\frac{6}{NC} \\Rightarrow NC = \\frac{6 \\cdot 6}{4} = 9\\text{ cm}$."
        ],
        answer: "$NC = 9\\text{ cm}$"
      },
      {
        title: "Tính độ dài đường trung bình",
        problem: "Cho $\\triangle ABC$ có $M, N$ lần lượt là trung điểm $AB, AC$ và $BC = 14\\text{ cm}$. Tính $MN$.",
        steps: [
          "$MN$ là đường trung bình của $\\triangle ABC$.",
          "Suy ra $MN = \\frac{1}{2} BC = 7\\text{ cm}$."
        ],
        answer: "$MN = 7\\text{ cm}$"
      }
    ]
  },
  {
    id: "g8-c5",
    grade: 8,
    order: 5,
    title: "Tam giác đồng dạng & Định lý Pythagore",
    subtitle: "Định lý Pythagore, 3 trường hợp đồng dạng (c.c.c, c.g.c, g.g) và ứng dụng đo đạc",
    strand: "Hình học & Đo lường",
    estimatedMinutes: 45,
    summaryPoints: [
      "Định lý Pythagore: Trong tam giác vuông, bình phương cạnh huyền bằng tổng bình phương hai cạnh góc vuông.",
      "Nếu $\\triangle ABC \\sim \\triangle A'B'C'$ theo tỉ số $k$ thì tỉ số chu vi bằng $k$ và tỉ số diện tích bằng $k^2$."
    ],
    keyFormulas: [
      { name: "Định lý Pythagore", latex: "a^2 + b^2 = c^2" },
      { name: "Tỉ số diện tích hai tam giác đồng dạng", latex: "\\frac{S_{ABC}}{S_{A'B'C'}} = k^2" }
    ],
    diagramId: "right-triangle",
    workedExamples: [
      {
        title: "Tính cạnh huyền bằng định lý Pythagore",
        problem: "Tam giác $ABC$ vuông tại $A$ có $AB = 6\\text{ cm}, AC = 8\\text{ cm}$. Tính $BC$.",
        steps: [
          "Áp dụng định lý Pythagore: $BC^2 = AB^2 + AC^2 = 6^2 + 8^2 = 36 + 64 = 100$.",
          "Suy ra $BC = \\sqrt{100} = 10\\text{ cm}$."
        ],
        answer: "$BC = 10\\text{ cm}$"
      },
      {
        title: "Tỉ số diện tích tam giác đồng dạng",
        problem: "Cho $\\triangle ABC \\sim \\triangle DEF$ theo tỉ số đồng dạng $k = 3$. Biết $S_{DEF} = 12\\text{ cm}^2$. Tính $S_{ABC}$.",
        steps: [
          "Tỉ số diện tích bằng bình phương tỉ số đồng dạng: $\\frac{S_{ABC}}{S_{DEF}} = k^2 = 3^2 = 9$.",
          "Suy ra $S_{ABC} = 9 \\cdot 12 = 108\\text{ cm}^2$."
        ],
        answer: "$108\\text{ cm}^2$"
      }
    ]
  },

  // ==================== LỚP 9 ====================
  {
    id: "g9-c1",
    grade: 9,
    order: 1,
    title: "Hệ phương trình bậc nhất hai ẩn",
    subtitle: "Giải hệ bằng phương pháp thế, cộng đại số và giải bài toán lập hệ phương trình",
    strand: "Số & Đại số",
    estimatedMinutes: 45,
    summaryPoints: [
      "Hệ phương trình bậc nhất hai ẩn có thể có nghiệm duy nhất, vô nghiệm hoặc vô số nghiệm.",
      "Hai phương pháp giải cơ bản: Phương pháp thế và Phương pháp cộng đại số."
    ],
    keyFormulas: [
      { name: "Dạng tổng quát hệ phương trình", latex: "\\begin{cases} ax + by = c \\\\ a'x + b'y = c' \\end{cases}" }
    ],
    workedExamples: [
      {
        title: "Giải hệ bằng phương pháp cộng đại số",
        problem: "Giải hệ phương trình $\\begin{cases} 2x + y = 7 \\\\ x - y = 2 \\end{cases}$.",
        steps: [
          "Cộng vế với vế hai phương trình: $(2x + x) + (y - y) = 7 + 2 \\Rightarrow 3x = 9 \\Rightarrow x = 3$.",
          "Thay $x = 3$ vào phương trình thứ hai: $3 - y = 2 \\Rightarrow y = 1$."
        ],
        answer: "$(x; y) = (3; 1)$"
      },
      {
        title: "Bài toán cổ lập hệ phương trình",
        problem: "Tổng hai số bằng $25$, hiệu của chúng bằng $7$. Tìm hai số đó.",
        steps: [
          "Gọi hai số là $x, y$ ($x > y$). Ta có hệ $x + y = 25$ và $x - y = 7$.",
          "Cộng hai phương trình: $2x = 32 \\Rightarrow x = 16$, suy ra $y = 25 - 16 = 9$."
        ],
        answer: "$16$ và $9$"
      }
    ]
  },
  {
    id: "g9-c2",
    grade: 9,
    order: 2,
    title: "Căn bậc hai & Căn bậc ba",
    subtitle: "Điều kiện có nghĩa, hằng đẳng thức căn, khử mẫu, trục căn thức và rút gọn biểu thức",
    strand: "Số & Đại số",
    estimatedMinutes: 45,
    summaryPoints: [
      "Biểu thức $\\sqrt{A}$ xác định khi và chỉ khi $A \\ge 0$.",
      "Hằng đẳng thức $\\sqrt{A^2} = |A|$.",
      "Trục căn thức ở mẫu bằng cách nhân cả tử và mẫu với biểu thức liên hợp."
    ],
    keyFormulas: [
      { name: "Hằng đẳng thức căn bậc hai", latex: "\\sqrt{A^2} = |A|" },
      { name: "Khai phương một tích", latex: "\\sqrt{A \\cdot B} = \\sqrt{A} \\cdot \\sqrt{B} \\quad (A, B \\ge 0)" },
      { name: "Trục căn thức", latex: "\\frac{1}{\\sqrt{a} - \\sqrt{b}} = \\frac{\\sqrt{a} + \\sqrt{b}}{a - b}" }
    ],
    workedExamples: [
      {
        title: "Rút gọn biểu thức chứa căn số",
        problem: "Rút gọn $A = \\sqrt{18} + \\sqrt{50} - 2\\sqrt{8}$.",
        steps: [
          "Đưa thừa số ra ngoài dấu căn: $\\sqrt{18} = 3\\sqrt{2}$, $\\sqrt{50} = 5\\sqrt{2}$, $2\\sqrt{8} = 4\\sqrt{2}$.",
          "Thu gọn: $A = (3 + 5 - 4)\\sqrt{2} = 4\\sqrt{2}$."
        ],
        answer: "$4\\sqrt{2}$"
      },
      {
        title: "Áp dụng hằng đẳng thức $\\sqrt{A^2} = |A|$",
        problem: "Tính $B = \\sqrt{(2 - \\sqrt{5})^2} + \\sqrt{5}$.",
        steps: [
          "Ta có $\\sqrt{(2 - \\sqrt{5})^2} = |2 - \\sqrt{5}|$.",
          "Vì $\\sqrt{5} > 2$ nên $|2 - \\sqrt{5}| = \\sqrt{5} - 2$.",
          "Suy ra $B = \\sqrt{5} - 2 + \\sqrt{5} = 2\\sqrt{5} - 2$."
        ],
        answer: "$2\\sqrt{5} - 2$"
      }
    ]
  },
  {
    id: "g9-c3",
    grade: 9,
    order: 3,
    title: "Hàm số y = ax² & Phương trình bậc hai (Vi-ét)",
    subtitle: "Đồ thị Parabol, công thức nghiệm Delta, định lý Vi-ét và ứng dụng thi vào 10",
    strand: "Số & Đại số",
    estimatedMinutes: 50,
    summaryPoints: [
      "Đồ thị hàm số $y = ax^2$ ($a \\neq 0$) là Parabol đỉnh $O(0;0)$, nhận trục $Oy$ làm trục đối xứng.",
      "Phương trình $ax^2 + bx + c = 0$ ($a \\neq 0$) có biệt thức $\\Delta = b^2 - 4ac$. Nếu $\\Delta > 0$ có 2 nghiệm phân biệt; $\\Delta = 0$ có nghiệm kép; $\\Delta < 0$ vô nghiệm.",
      "Định lý Vi-ét: Khi $\\Delta \\ge 0$, tổng hai nghiệm $x_1 + x_2 = -\\frac{b}{a}$, tích hai nghiệm $x_1 x_2 = \\frac{c}{a}$."
    ],
    keyFormulas: [
      { name: "Công thức nghiệm", latex: "\\Delta = b^2 - 4ac, \\quad x_{1,2} = \\frac{-b \\pm \\sqrt{\\Delta}}{2a}" },
      { name: "Định lý Vi-ét", latex: "S = x_1 + x_2 = -\\frac{b}{a}, \\quad P = x_1 x_2 = \\frac{c}{a}" },
      { name: "Biểu thức đối xứng quen thuộc", latex: "x_1^2 + x_2^2 = S^2 - 2P" }
    ],
    diagramId: "parabola",
    workedExamples: [
      {
        title: "Giải phương trình bậc hai bằng Delta",
        problem: "Giải phương trình $x^2 - 5x + 6 = 0$.",
        steps: [
          "Tính $\\Delta = (-5)^2 - 4 \\cdot 1 \\cdot 6 = 25 - 24 = 1 > 0$.",
          "Phương trình có hai nghiệm phân biệt: $x_1 = \\frac{5 + 1}{2} = 3$, $x_2 = \\frac{5 - 1}{2} = 2$."
        ],
        answer: "$x_1 = 3; x_2 = 2$"
      },
      {
        title: "Ứng dụng định lý Vi-ét",
        problem: "Gọi $x_1, x_2$ là hai nghiệm của phương trình $x^2 - 7x + 10 = 0$. Không giải phương trình, tính $x_1^2 + x_2^2$.",
        steps: [
          "Theo định lý Vi-ét: $x_1 + x_2 = 7$ và $x_1 x_2 = 10$.",
          "Ta có $x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1 x_2 = 7^2 - 2 \\cdot 10 = 49 - 20 = 29$."
        ],
        answer: "$29$"
      }
    ]
  },
  {
    id: "g9-c4",
    grade: 9,
    order: 4,
    title: "Hệ thức lượng trong tam giác vuông",
    subtitle: "Tỉ số lượng giác sin, cos, tan, cot và ứng dụng đo chiều cao thực tế",
    strand: "Hình học & Đo lường",
    estimatedMinutes: 40,
    summaryPoints: [
      "Trong tam giác vuông: $\\sin = \\frac{\\text{đối}}{\\text{huyền}}$, $\\cos = \\frac{\\text{kề}}{\\text{huyền}}$, $\\tan = \\frac{\\text{đối}}{\\text{kề}}$, $\\cot = \\frac{\\text{kề}}{\\text{đối}}$.",
      "Hai góc phụ nhau $\\alpha + \\beta = 90^\\circ$ thì $\\sin \\alpha = \\cos \\beta$ và $\\tan \\alpha = \\cot \\beta$."
    ],
    keyFormulas: [
      { name: "Hệ thức cơ bản", latex: "\\sin^2 \\alpha + \\cos^2 \\alpha = 1" },
      { name: "Liên hệ tan và cot", latex: "\\tan \\alpha \\cdot \\cot \\alpha = 1, \\quad \\tan \\alpha = \\frac{\\sin \\alpha}{\\cos \\alpha}" }
    ],
    diagramId: "right-triangle",
    workedExamples: [
      {
        title: "Tính tỉ số lượng giác",
        problem: "Cho $\\triangle ABC$ vuông tại $A$ có $AB = 3\\text{ cm}, AC = 4\\text{ cm}$. Tính $\\sin B$ và $\\tan C$.",
        steps: [
          "Theo Pythagore: $BC = \\sqrt{3^2 + 4^2} = 5\\text{ cm}$.",
          "$\\sin B = \\frac{AC}{BC} = \\frac{4}{5} = 0,8$.",
          "$\\tan C = \\frac{AB}{AC} = \\frac{3}{4} = 0,75$."
        ],
        answer: "$\\sin B = 0,8$; $\\tan C = 0,75$"
      },
      {
        title: "Ứng dụng tính chiều cao cột cờ",
        problem: "Tia nắng chiếu tạo với mặt đất góc $45^\\circ$, bóng một cột cờ trên mặt đất dài $12\\text{ m}$. Tính chiều cao cột cờ.",
        steps: [
          "Gọi chiều cao cột cờ là $h$: $\\tan 45^\\circ = \\frac{h}{12}$.",
          "Vì $\\tan 45^\\circ = 1$ nên $h = 12\\text{ m}$."
        ],
        answer: "$12\\text{ m}$"
      }
    ]
  },
  {
    id: "g9-c5",
    grade: 9,
    order: 5,
    title: "Đường tròn & Góc với đường tròn",
    subtitle: "Tiếp tuyến, góc ở tâm, góc nội tiếp, tứ giác nội tiếp, độ dài cung và diện tích quạt",
    strand: "Hình học & Đo lường",
    estimatedMinutes: 50,
    summaryPoints: [
      "Góc nội tiếp có số đo bằng nửa số đo cung bị chắn (và bằng nửa góc ở tâm cùng chắn một cung).",
      "Góc nội tiếp chắn nửa đường tròn là góc vuông ($90^\\circ$).",
      "Tứ giác nội tiếp có tổng hai góc đối nhau bằng $180^\\circ$."
    ],
    keyFormulas: [
      { name: "Độ dài cung tròn n°", latex: "l = \\frac{\\pi R n}{180}" },
      { name: "Diện tích hình quạt tròn", latex: "S_q = \\frac{\\pi R^2 n}{360}" },
      { name: "Tứ giác nội tiếp ABCD", latex: "\\widehat{A} + \\widehat{C} = \\widehat{B} + \\widehat{D} = 180^\\circ" }
    ],
    diagramId: "circle-inscribed",
    workedExamples: [
      {
        title: "Tính góc nội tiếp từ góc ở tâm",
        problem: "Cho đường tròn $(O)$ có góc ở tâm $\\widehat{AOB} = 100^\\circ$. Điểm $C$ thuộc cung lớn $AB$. Tính góc nội tiếp $\\widehat{ACB}$.",
        steps: [
          "Góc nội tiếp $\\widehat{ACB}$ và góc ở tâm $\\widehat{AOB}$ cùng chắn cung nhỏ $AB$.",
          "Suy ra $\\widehat{ACB} = \\frac{1}{2} \\widehat{AOB} = 50^\\circ$."
        ],
        answer: "$50^\\circ$"
      },
      {
        title: "Tính góc trong tứ giác nội tiếp",
        problem: "Tứ giác $ABCD$ nội tiếp đường tròn $(O)$ có $\\widehat{A} = 72^\\circ$. Tính $\\widehat{C}$.",
        steps: [
          "Trong tứ giác nội tiếp, tổng hai góc đối bằng $180^\\circ$.",
          "$\\widehat{C} = 180^\\circ - 72^\\circ = 108^\\circ$."
        ],
        answer: "$108^\\circ$"
      }
    ]
  }
];

for (const chapter of CURRICULUM_CHAPTERS) {
  const extra = GRADE7_EXTRA_EXAMPLES[chapter.id];
  if (extra) chapter.workedExamples.push(...extra);
}

export function getChaptersByGrade(grade: Grade): Chapter[] {
  return CURRICULUM_CHAPTERS.filter((c) => c.grade === grade).sort((a, b) => a.order - b.order);
}

export function getChapterById(id: string): Chapter | undefined {
  return CURRICULUM_CHAPTERS.find((c) => c.id === id);
}
