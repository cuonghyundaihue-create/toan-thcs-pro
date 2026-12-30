import { CommonMistake, Difficulty, Grade, Question, QuestionFigure, QuestionType, RubricCriterion } from "../types";
import { getChapterById } from "./curriculum";
import { BANK_NUMBER_MISTAKES, BANK_OPTION_MISTAKES, NUMBER_MISTAKES, OPTION_MISTAKES } from "./questionMistakes";
import questionHints from "./questionHints.json";

/** Gợi ý tầng 1 riêng cho từng câu gốc (từ v1.0.13). Câu kho bổ sung có gợi ý ngay trong tệp của chương. */
const CORE_HINTS = questionHints as Record<string, string>;

interface RawQ {
  id: string;
  cid: string;
  d: Difficulty;
  t: QuestionType;
  prompt: string;
  options?: string[];
  correct?: number;
  ans?: string[];
  num?: number;
  ansDisplay: string;
  hint?: string;
  steps: string[];
  rubric?: RubricCriterion[];
  diagramId?: string;
  fig?: QuestionFigure;
}

function makeRubric(s1: string, k1: string[], s2: string, k2: string[], ans: string): RubricCriterion[] {
  return [
    { id: "r1", label: s1, points: 0.5, keywords: k1 },
    { id: "r2", label: s2, points: 0.75, keywords: k2 },
    { id: "r3", label: `Kết luận đúng đáp số (${ans})`, points: 0.75, keywords: [ans.toLowerCase()] }
  ];
}

const RAW_QUESTIONS: RawQ[] = [
  // ==================== LỚP 6 - CHƯƠNG 1: TẬP HỢP & SỐ TỰ NHIÊN ====================
  {
    id: "q-g6c1-1", cid: "g6-c1", d: 1, t: "mcq",
    prompt: "Giá trị của lũy thừa $2^5$ bằng bao nhiêu?",
    options: ["$10$", "$16$", "$32$", "$64$"], correct: 2, num: 32, ansDisplay: "$32$",
    steps: ["$2^5 = 2 \\cdot 2 \\cdot 2 \\cdot 2 \\cdot 2 = 32$."]
  },
  {
    id: "q-g6c1-2", cid: "g6-c1", d: 1, t: "short_answer",
    prompt: "Trong các số $11; 15; 21; 27$, số nào là số nguyên tố?",
    ans: ["11"], num: 11, ansDisplay: "$11$",
    steps: ["$15$ chia hết cho $3, 5$; $21$ chia hết cho $3, 7$; $27$ chia hết cho $3$.", "Riêng $11$ chỉ có hai ước là $1$ và $11$ nên $11$ là số nguyên tố."]
  },
  {
    id: "q-g6c1-3", cid: "g6-c1", d: 2, t: "mcq",
    prompt: "Tính giá trị biểu thức $A = 3^2 \\cdot 4 - 2^3 \\cdot 3$.",
    options: ["$10$", "$12$", "$18$", "$24$"], correct: 1, num: 12, ansDisplay: "$12$",
    steps: ["$3^2 = 9$ và $2^3 = 8$.", "$A = 9 \\cdot 4 - 8 \\cdot 3 = 36 - 24 = 12$."]
  },
  {
    id: "q-g6c1-4", cid: "g6-c1", d: 2, t: "short_answer",
    prompt: "Tìm $\\text{ƯCLN}(24, 36)$.",
    ans: ["12"], num: 12, ansDisplay: "$12$",
    steps: ["$24 = 2^3 \\cdot 3$ và $36 = 2^2 \\cdot 3^2$.", "$\\text{ƯCLN}(24, 36) = 2^2 \\cdot 3 = 12$."]
  },
  {
    id: "q-g6c1-5", cid: "g6-c1", d: 3, t: "essay",
    prompt: "Một lớp có $24$ nam và $18$ nữ. Cô giáo muốn chia đều học sinh thành các tổ sao cho các tổ có số nam như nhau và số nữ như nhau. Hỏi có thể chia được nhiều nhất bao nhiêu tổ?",
    num: 6, ansDisplay: "$6$ tổ",
    steps: [
      "Gọi số tổ nhiều nhất có thể chia là $a$ ($a \\in \\mathbb{N}^*$).",
      "Theo đề bài $a = \\text{ƯCLN}(24, 18)$.",
      "Ta có $24 = 2^3 \\cdot 3$, $18 = 2 \\cdot 3^2 \\Rightarrow \\text{ƯCLN}(24, 18) = 2 \\cdot 3 = 6$.",
      "Vậy chia được nhiều nhất $6$ tổ."
    ],
    rubric: makeRubric("Xác định số tổ nhiều nhất là ƯCLN(24, 18)", ["ưcln", "ucln", "ước chung lớn nhất"], "Phân tích đúng 24 và 18 ra thừa số nguyên tố", ["24", "18", "2", "3"], "6")
  },
  {
    id: "q-g6c1-6", cid: "g6-c1", d: 4, t: "handwriting",
    prompt: "Tìm số tự nhiên $x$ biết $3^{x+1} - 3^x = 162$. (Trình bày viết tay từng bước biến đổi).",
    num: 4, ansDisplay: "$x = 4$",
    steps: [
      "Đặt thừa số chung $3^x$: $3^x(3 - 1) = 162$.",
      "Suy ra $2 \\cdot 3^x = 162 \\Rightarrow 3^x = 81$.",
      "Vì $81 = 3^4$ nên $x = 4$."
    ],
    rubric: makeRubric("Đặt nhân tử chung 3^x(3 - 1) = 162", ["3^x", "2"], "Tìm được 3^x = 81 = 3^4", ["81", "3^4"], "4")
  },

  // ==================== LỚP 6 - CHƯƠNG 2: SỐ NGUYÊN ====================
  {
    id: "q-g6c2-1", cid: "g6-c2", d: 1, t: "mcq",
    prompt: "Kết quả của phép tính $(-15) + (-27)$ là:",
    options: ["$-42$", "$-12$", "$12$", "$42$"], correct: 0, num: -42, ansDisplay: "$-42$",
    steps: ["Cộng hai số nguyên âm: $-(15 + 27) = -42$."]
  },
  {
    id: "q-g6c2-2", cid: "g6-c2", d: 1, t: "short_answer",
    prompt: "Số đối của số nguyên $-2026$ là số nào?",
    ans: ["2026"], num: 2026, ansDisplay: "$2026$",
    steps: ["Số đối của $-a$ là $a$, nên số đối của $-2026$ là $2026$."]
  },
  {
    id: "q-g6c2-3", cid: "g6-c2", d: 2, t: "mcq",
    prompt: "Tính giá trị biểu thức $(-12) \\cdot 5 + (-12) \\cdot 5$:",
    options: ["$-120$", "$-60$", "$0$", "$120$"], correct: 0, num: -120, ansDisplay: "$-120$",
    steps: ["$(-12) \\cdot (5 + 5) = (-12) \\cdot 10 = -120$."]
  },
  {
    id: "q-g6c2-4", cid: "g6-c2", d: 2, t: "short_answer",
    prompt: "Tìm số nguyên $x$ biết $x + 18 = 5$.",
    ans: ["-13"], num: -13, ansDisplay: "$-13$",
    steps: ["$x = 5 - 18 = -13$."]
  },
  {
    id: "q-g6c2-5", cid: "g6-c2", d: 3, t: "essay",
    prompt: "Tính hợp lý biểu thức $B = (-58) + 275 - (175 - 58)$ bằng cách áp dụng quy tắc dấu ngoặc.",
    num: 100, ansDisplay: "$100$",
    steps: [
      "Bỏ dấu ngoặc có dấu trừ đằng trước: $B = -58 + 275 - 175 + 58$.",
      "Nhóm hợp lý: $B = (-58 + 58) + (275 - 175) = 0 + 100 = 100$."
    ],
    rubric: makeRubric("Bỏ ngoặc đổi dấu đúng: -175 + 58", ["-175", "+ 58", "+58"], "Nhóm số đối (-58 + 58) = 0 và (275 - 175) = 100", ["275", "175", "0"], "100")
  },
  {
    id: "q-g6c2-6", cid: "g6-c2", d: 4, t: "handwriting",
    prompt: "Tìm tất cả các số nguyên $n$ sao cho $(n + 5)$ chia hết cho $(n + 1)$. (Viết tay lời giải đầy đủ).",
    ansDisplay: "$n \\in \\{-5; -3; -2; 0; 1; 3\\}$",
    steps: [
      "Ta có $n + 5 = (n + 1) + 4$.",
      "Để $(n + 5) \\vdots (n + 1)$ thì $4 \\vdots (n + 1)$, tức $n + 1 \\in \\text{Ư}(4) = \\{\\pm 1; \\pm 2; \\pm 4\\}$.",
      "Giải từng trường hợp ta được $n \\in \\{-5; -3; -2; 0; 1; 3\\}$."
    ],
    rubric: makeRubric("Tách được n + 5 = (n + 1) + 4", ["n+1", "4"], "Lập luận n + 1 thuộc Ư(4) = {±1, ±2, ±4}", ["ư(4)", "±1", "±2", "±4"], "3")
  },

  // ==================== LỚP 6 - CHƯƠNG 3: PHÂN SỐ & SỐ THẬP PHÂN ====================
  {
    id: "q-g6c3-1", cid: "g6-c3", d: 1, t: "mcq",
    prompt: "Phân số rút gọn đến tối giản của $\\frac{18}{24}$ là:",
    options: ["$\\frac{2}{3}$", "$\\frac{3}{4}$", "$\\frac{6}{8}$", "$\\frac{9}{12}$"], correct: 1, num: 0.75, ansDisplay: "$\\frac{3}{4}$",
    steps: ["Chia cả tử và mẫu cho $\\text{ƯCLN}(18, 24) = 6$: $\\frac{18:6}{24:6} = \\frac{3}{4}$."]
  },
  {
    id: "q-g6c3-2", cid: "g6-c3", d: 1, t: "short_answer",
    prompt: "Tính $\\frac{2}{5} + \\frac{3}{10}$ (nhập dưới dạng phân số hoặc số thập phân).",
    ans: ["7/10", "0.7", "0,7"], num: 0.7, ansDisplay: "$\\frac{7}{10}$",
    steps: ["Quy đồng mẫu số chung $10$: $\\frac{4}{10} + \\frac{3}{10} = \\frac{7}{10}$."]
  },
  {
    id: "q-g6c3-3", cid: "g6-c3", d: 2, t: "mcq",
    prompt: "Tìm $\\frac{3}{4}$ của $60$:",
    options: ["$35$", "$40$", "$45$", "$48$"], correct: 2, num: 45, ansDisplay: "$45$",
    steps: ["$60 \\cdot \\frac{3}{4} = 15 \\cdot 3 = 45$."]
  },
  {
    id: "q-g6c3-4", cid: "g6-c3", d: 2, t: "short_answer",
    prompt: "Một lớp có $40$ học sinh, trong đó có $18$ học sinh giỏi. Tính tỉ số phần trăm học sinh giỏi của lớp (chỉ nhập số).",
    ans: ["45", "45%"], num: 45, ansDisplay: "$45\\%$",
    steps: ["$\\frac{18}{40} \\cdot 100\\% = 0,45 \\cdot 100\\% = 45\\%$."]
  },
  {
    id: "q-g6c3-5", cid: "g6-c3", d: 3, t: "essay",
    prompt: "Một cửa hàng giảm giá $15\\%$ cho một chiếc xe đạp có giá niêm yết $2\\,400\\,000$ đồng. Tính giá bán chiếc xe đạp sau khi giảm.",
    num: 2040000, ansDisplay: "$2\\,040\\,000$ đồng",
    steps: [
      "Số tiền được giảm là: $2\\,400\\,000 \\cdot 15\\% = 360\\,000$ (đồng).",
      "Giá bán sau khi giảm: $2\\,400\\,000 - 360\\,000 = 2\\,040\\,000$ (đồng)."
    ],
    rubric: makeRubric("Tính đúng số tiền giảm 15% = 360.000đ", ["360000", "360.000", "360,000", "15%"], "Lấy giá niêm yết trừ tiền giảm", ["2400000", "2.400.000", "-"], "2040000")
  },
  {
    id: "q-g6c3-6", cid: "g6-c3", d: 4, t: "handwriting",
    prompt: "Tính tổng dãy phân số theo quy luật: $S = \\frac{1}{1 \\cdot 2} + \\frac{1}{2 \\cdot 3} + \\frac{1}{3 \\cdot 4} + \\dots + \\frac{1}{9 \\cdot 10}$.",
    num: 0.9, ansDisplay: "$\\frac{9}{10}$",
    steps: [
      "Áp dụng $\\frac{1}{n(n+1)} = \\frac{1}{n} - \\frac{1}{n+1}$.",
      "$S = 1 - \\frac{1}{2} + \\frac{1}{2} - \\frac{1}{3} + \\dots + \\frac{1}{9} - \\frac{1}{10} = 1 - \\frac{1}{10} = \\frac{9}{10}$."
    ],
    rubric: makeRubric("Tách từng phân số thành hiệu 1/n - 1/(n+1)", ["1/2", "1/3"], "Khử các số hạng đối nhau còn 1 - 1/10", ["1 - 1/10", "1/10"], "9/10")
  },

  // ==================== LỚP 6 - CHƯƠNG 4: HÌNH HỌC TRỰC QUAN & PHẲNG ====================
  {
    id: "q-g6c4-1", cid: "g6-c4", d: 1, t: "mcq", diagramId: "geometry-basic",
    prompt: "Nếu $M$ là trung điểm của đoạn thẳng $AB = 14\\text{ cm}$ thì độ dài $MA$ bằng:",
    options: ["$6\\text{ cm}$", "$7\\text{ cm}$", "$14\\text{ cm}$", "$28\\text{ cm}$"], correct: 1, num: 7, ansDisplay: "$7\\text{ cm}$",
    steps: ["$MA = \\frac{AB}{2} = \\frac{14}{2} = 7\\text{ cm}$."]
  },
  {
    id: "q-g6c4-2", cid: "g6-c4", d: 1, t: "short_answer",
    prompt: "Tính diện tích hình thoi có độ dài hai đường chéo là $8\\text{ cm}$ và $12\\text{ cm}$ (đơn vị $\\text{cm}^2$).",
    ans: ["48"], num: 48, ansDisplay: "$48\\text{ cm}^2$",
    steps: ["$S = \\frac{d_1 \\cdot d_2}{2} = \\frac{8 \\cdot 12}{2} = 48\\text{ cm}^2$."]
  },
  {
    id: "q-g6c4-3", cid: "g6-c4", d: 2, t: "mcq",
    prompt: "Góc có số đo $125^\\circ$ thuộc loại góc nào?",
    options: ["Góc nhọn", "Góc vuông", "Góc tù", "Góc bẹt"], correct: 2, ansDisplay: "Góc tù",
    steps: ["Vì $90^\\circ < 125^\\circ < 180^\\circ$ nên đây là góc tù."]
  },
  {
    id: "q-g6c4-4", cid: "g6-c4", d: 2, t: "short_answer",
    prompt: "Chu vi hình chữ nhật có chiều dài $15\\text{ cm}$, chiều rộng $9\\text{ cm}$ là bao nhiêu cm?",
    ans: ["48"], num: 48, ansDisplay: "$48\\text{ cm}$",
    steps: ["$P = 2(15 + 9) = 48\\text{ cm}$."]
  },
  {
    id: "q-g6c4-5", cid: "g6-c4", d: 3, t: "essay", diagramId: "geometry-basic",
    prompt: "Trên tia $Ox$ lấy hai điểm $A, B$ sao cho $OA = 5\\text{ cm}, OB = 13\\text{ cm}$. Gọi $I$ là trung điểm $AB$. Tính độ dài $OI$.",
    num: 9, ansDisplay: "$9\\text{ cm}$",
    steps: [
      "Vì $OA < OB$ nên $A$ nằm giữa $O$ và $B$, suy ra $AB = OB - OA = 13 - 5 = 8\\text{ cm}$.",
      "Vì $I$ là trung điểm $AB$ nên $AI = \\frac{8}{2} = 4\\text{ cm}$.",
      "Suy ra $OI = OA + AI = 5 + 4 = 9\\text{ cm}$."
    ],
    rubric: makeRubric("Tính đúng AB = 13 - 5 = 8 cm", ["8", "13 - 5"], "Tính đúng AI = 4 cm và OI = OA + AI", ["4", "5 + 4"], "9")
  },
  {
    id: "q-g6c4-6", cid: "g6-c4", d: 4, t: "handwriting",
    prompt: "Một sân trường hình chữ nhật dài $40\\text{ m}$, rộng $25\\text{ m}$. Người ta làm một lối đi rộng $2\\text{ m}$ xung quanh bên trong sân, phần còn lại trồng cỏ. Vẽ hình minh họa và tính diện tích phần trồng cỏ.",
    num: 756, ansDisplay: "$756\\text{ m}^2$",
    steps: [
      "Chiều dài phần trồng cỏ: $40 - 2 \\cdot 2 = 36\\text{ m}$.",
      "Chiều rộng phần trồng cỏ: $25 - 2 \\cdot 2 = 21\\text{ m}$.",
      "Diện tích trồng cỏ: $36 \\cdot 21 = 756\\text{ m}^2$."
    ],
    rubric: makeRubric("Vẽ hình và tính đúng chiều dài/rộng phần cỏ: 36m và 21m", ["36", "21"], "Nhân đúng diện tích 36 × 21", ["756"], "756")
  },

  // ==================== LỚP 6 - CHƯƠNG 5: THỐNG KÊ & XÁC SUẤT ====================
  {
    id: "q-g6c5-1", cid: "g6-c5", d: 1, t: "mcq",
    prompt: "Gieo một con xúc xắc $6$ mặt cân đối. Sự kiện nào sau đây là sự kiện KHÔNG THỂ xảy ra?",
    options: ["Xuất hiện mặt 1 chấm", "Xuất hiện mặt chẵn", "Xuất hiện mặt 7 chấm", "Xuất hiện mặt 6 chấm"], correct: 2, ansDisplay: "Xuất hiện mặt 7 chấm",
    steps: ["Xúc xắc chỉ có các mặt từ $1$ đến $6$ chấm nên không thể ra mặt $7$ chấm."]
  },
  {
    id: "q-g6c5-2", cid: "g6-c5", d: 1, t: "short_answer",
    prompt: "Tung đồng xu $40$ lần thấy có $18$ lần xuất hiện mặt Ngửa. Số lần xuất hiện mặt Sấp là bao nhiêu?",
    ans: ["22"], num: 22, ansDisplay: "$22$",
    steps: ["Số lần mặt Sấp: $40 - 18 = 22$ lần."]
  },
  {
    id: "q-g6c5-3", cid: "g6-c5", d: 2, t: "mcq",
    prompt: "Trong hộp có bóng xanh và đỏ. Lấy ngẫu nhiên $20$ lần (có hoàn lại) thấy $12$ lần bóng xanh. Xác suất thực nghiệm lấy được bóng xanh là:",
    options: ["$0,4$", "$0,5$", "$0,6$", "$0,8$"], correct: 2, num: 0.6, ansDisplay: "$0,6$",
    steps: ["$P = \\frac{12}{20} = 0,6$."]
  },
  {
    id: "q-g6c5-4", cid: "g6-c5", d: 2, t: "short_answer",
    prompt: "Điểm 4 bài kiểm tra của Lan là $8; 9; 7; 10$. Tính điểm trung bình của Lan.",
    ans: ["8.5", "8,5", "17/2"], num: 8.5, ansDisplay: "$8,5$",
    steps: ["$(8 + 9 + 7 + 10) : 4 = 34 : 4 = 8,5$."]
  },
  {
    id: "q-g6c5-5", cid: "g6-c5", d: 3, t: "essay",
    prompt: "Một xạ thủ bắn $50$ phát đạn thì có $42$ phát trúng hồng tâm. Tính xác suất thực nghiệm của sự kiện bắn trúng và sự kiện bắn trượt (theo phần trăm).",
    num: 84, ansDisplay: "Trúng $84\\%$, Trượt $16\\%$",
    steps: [
      "Xác suất thực nghiệm bắn trúng: $\\frac{42}{50} \\cdot 100\\% = 84\\%$.",
      "Số phát trượt: $50 - 42 = 8$. Xác suất thực nghiệm bắn trượt: $\\frac{8}{50} \\cdot 100\\% = 16\\%$."
    ],
    rubric: makeRubric("Tính đúng xác suất trúng 42/50 = 84%", ["84", "42/50"], "Tính đúng xác suất trượt 8/50 = 16%", ["16", "8/50"], "84")
  },
  {
    id: "q-g6c5-6", cid: "g6-c5", d: 4, t: "handwriting",
    prompt: "Điểm trung bình $4$ bài kiểm tra của Minh là $8,0$. Hỏi bài thứ $5$ Minh cần đạt ít nhất bao nhiêu điểm để điểm trung bình $5$ bài đạt $8,4$?",
    num: 10, ansDisplay: "$10$ điểm",
    steps: [
      "Tổng điểm $4$ bài đầu: $8,0 \\cdot 4 = 32$.",
      "Tổng điểm cần có sau $5$ bài: $8,4 \\cdot 5 = 42$.",
      "Điểm bài thứ $5$ cần đạt: $42 - 32 = 10$ điểm."
    ],
    rubric: makeRubric("Tính tổng điểm 4 bài = 32 và 5 bài = 42", ["32", "42"], "Lấy 42 - 32 = 10 điểm", ["42 - 32"], "10")
  },

  // ==================== LỚP 7 - CHƯƠNG 1: SỐ HỮU TỈ & SỐ THỰC ====================
  {
    id: "q-g7c1-1", cid: "g7-c1", d: 1, t: "mcq",
    prompt: "Căn bậc hai số học của $81$ là:",
    options: ["$-9$", "$9$", "$\\pm 9$", "$81$"], correct: 1, num: 9, ansDisplay: "$9$",
    steps: ["Căn bậc hai số học luôn không âm: $\\sqrt{81} = 9$."]
  },
  {
    id: "q-g7c1-2", cid: "g7-c1", d: 1, t: "short_answer",
    prompt: "Tính giá trị $|-7,5| + 2,5$.",
    ans: ["10"], num: 10, ansDisplay: "$10$",
    steps: ["$|-7,5| = 7,5$, nên $7,5 + 2,5 = 10$."]
  },
  {
    id: "q-g7c1-3", cid: "g7-c1", d: 2, t: "mcq",
    prompt: "Kết quả của phép tính $\\left(\\frac{1}{2}\\right)^3 \\cdot 2^3$ bằng:",
    options: ["$0$", "$1$", "$2$", "$8$"], correct: 1, num: 1, ansDisplay: "$1$",
    steps: ["$(\\frac{1}{2} \\cdot 2)^3 = 1^3 = 1$."]
  },
  {
    id: "q-g7c1-4", cid: "g7-c1", d: 2, t: "short_answer",
    prompt: "Tính $M = \\sqrt{36} + \\sqrt{64} - \\sqrt{25}$.",
    ans: ["9"], num: 9, ansDisplay: "$9$",
    steps: ["$M = 6 + 8 - 5 = 9$."]
  },
  {
    id: "q-g7c1-5", cid: "g7-c1", d: 3, t: "essay",
    prompt: "Tìm tất cả các giá trị $x$ thỏa mãn $|2x - 1| = 5$.",
    num: 3, ansDisplay: "$x = 3$ hoặc $x = -2$",
    steps: [
      "Trường hợp 1: $2x - 1 = 5 \\Rightarrow 2x = 6 \\Rightarrow x = 3$.",
      "Trường hợp 2: $2x - 1 = -5 \\Rightarrow 2x = -4 \\Rightarrow x = -2$."
    ],
    rubric: makeRubric("Chia đúng 2 trường hợp 2x - 1 = 5 và 2x - 1 = -5", ["2x - 1 = 5", "-5"], "Giải ra x = 3 và x = -2", ["3", "-2"], "-2")
  },
  {
    id: "q-g7c1-6", cid: "g7-c1", d: 4, t: "handwriting",
    prompt: "Tìm giá trị nhỏ nhất của biểu thức $A = |x - 3| + 2026$ và cho biết dấu bằng xảy ra khi nào.",
    num: 2026, ansDisplay: "$\\min A = 2026$ khi $x = 3$",
    steps: [
      "Vì $|x - 3| \\ge 0$ với mọi $x \\in \\mathbb{R}$ nên $A = |x - 3| + 2026 \\ge 2026$.",
      "Dấu bằng xảy ra khi $x - 3 = 0 \\Leftrightarrow x = 3$."
    ],
    rubric: makeRubric("Lập luận |x - 3| ≥ 0 với mọi x", ["≥ 0", ">= 0"], "Kết luận min A = 2026 khi x = 3", ["2026", "x = 3"], "2026")
  },

  // ==================== LỚP 7 - CHƯƠNG 2: TỈ LỆ THỨC & ĐẠI LƯỢNG TỈ LỆ ====================
  {
    id: "q-g7c2-1", cid: "g7-c2", d: 1, t: "mcq",
    prompt: "Tìm $x$ trong tỉ lệ thức $\\frac{x}{6} = \\frac{5}{3}$:",
    options: ["$8$", "$10$", "$12$", "$15$"], correct: 1, num: 10, ansDisplay: "$10$",
    steps: ["$x = \\frac{6 \\cdot 5}{3} = 10$."]
  },
  {
    id: "q-g7c2-2", cid: "g7-c2", d: 1, t: "short_answer",
    prompt: "Cho $y$ tỉ lệ thuận với $x$ theo hệ số tỉ lệ $k = 4$. Khi $x = 3$ thì $y$ bằng bao nhiêu?",
    ans: ["12"], num: 12, ansDisplay: "$12$",
    steps: ["$y = kx = 4 \\cdot 3 = 12$."]
  },
  {
    id: "q-g7c2-3", cid: "g7-c2", d: 2, t: "mcq",
    prompt: "Cho $\\frac{x}{2} = \\frac{y}{5}$ và $x + y = 21$. Giá trị của $y$ là:",
    options: ["$6$", "$10$", "$15$", "$18$"], correct: 2, num: 15, ansDisplay: "$15$",
    steps: ["$\\frac{x}{2} = \\frac{y}{5} = \\frac{21}{7} = 3 \\Rightarrow y = 5 \\cdot 3 = 15$."]
  },
  {
    id: "q-g7c2-4", cid: "g7-c2", d: 2, t: "short_answer",
    prompt: "8 máy cày cày xong cánh đồng trong 6 giờ. Hỏi 12 máy cày cùng năng suất cày xong trong mấy giờ?",
    ans: ["4"], num: 4, ansDisplay: "$4$ giờ",
    steps: ["Tỉ lệ nghịch: $12 \\cdot t = 8 \\cdot 6 = 48 \\Rightarrow t = 4$ giờ."]
  },
  {
    id: "q-g7c2-5", cid: "g7-c2", d: 3, t: "essay",
    prompt: "Ba lớp 7A, 7B, 7C trồng tổng cộng $90$ cây xanh. Biết số cây của ba lớp tỉ lệ với $2; 3; 4$. Tính số cây mỗi lớp trồng được.",
    num: 40, ansDisplay: "7A: $20$, 7B: $30$, 7C: $40$ cây",
    steps: [
      "Gọi số cây ba lớp là $a, b, c$: $\\frac{a}{2} = \\frac{b}{3} = \\frac{c}{4}$ và $a + b + c = 90$.",
      "Áp dụng tính chất dãy tỉ số bằng nhau: $\\frac{a+b+c}{2+3+4} = \\frac{90}{9} = 10$.",
      "Suy ra $a = 20, b = 30, c = 40$."
    ],
    rubric: makeRubric("Lập đúng dãy tỉ số a/2 = b/3 = c/4", ["a/2", "b/3", "c/4", "90"], "Tính đúng hệ số tỉ lệ 90/9 = 10", ["10", "20", "30"], "40")
  },
  {
    id: "q-g7c2-6", cid: "g7-c2", d: 4, t: "handwriting",
    prompt: "Tìm $x, y, z$ biết $\\frac{x}{2} = \\frac{y}{3}$, $\\frac{y}{4} = \\frac{z}{5}$ và $x + y - z = 10$.",
    ansDisplay: "$x = 16, y = 24, z = 30$",
    steps: [
      "Quy đồng tỉ số $y$: $\\frac{x}{8} = \\frac{y}{12} = \\frac{z}{15}$.",
      "Áp dụng dãy tỉ số bằng nhau: $\\frac{x + y - z}{8 + 12 - 15} = \\frac{10}{5} = 2$.",
      "Suy ra $x = 16, y = 24, z = 30$."
    ],
    rubric: makeRubric("Đưa về cùng dãy tỉ số x/8 = y/12 = z/15", ["8", "12", "15"], "Tính đúng tỉ số chung = 2", ["10/5", "2"], "30")
  },

  // ==================== LỚP 7 - CHƯƠNG 3: ĐA THỨC MỘT BIẾN ====================
  {
    id: "q-g7c3-1", cid: "g7-c3", d: 1, t: "mcq",
    prompt: "Bậc của đa thức $P(x) = 3x^4 - 5x^2 + 7x - 1$ là:",
    options: ["$1$", "$2$", "$3$", "$4$"], correct: 3, num: 4, ansDisplay: "$4$",
    steps: ["Số mũ cao nhất của $x$ là $4$ nên bậc của $P(x)$ là $4$."]
  },
  {
    id: "q-g7c3-2", cid: "g7-c3", d: 1, t: "short_answer",
    prompt: "Tính giá trị đa thức $P(x) = 2x^2 - 3x + 1$ tại $x = 2$.",
    ans: ["3"], num: 3, ansDisplay: "$3$",
    steps: ["$P(2) = 2 \\cdot 4 - 3 \\cdot 2 + 1 = 8 - 6 + 1 = 3$."]
  },
  {
    id: "q-g7c3-3", cid: "g7-c3", d: 2, t: "mcq",
    prompt: "Nghiệm của đa thức $Q(x) = 4x + 12$ là:",
    options: ["$-3$", "$-4$", "$3$", "$4$"], correct: 0, num: -3, ansDisplay: "$-3$",
    steps: ["$4x + 12 = 0 \\Rightarrow x = -3$."]
  },
  {
    id: "q-g7c3-4", cid: "g7-c3", d: 2, t: "short_answer",
    prompt: "Tìm hệ số cao nhất của đa thức $H(x) = 5x^2 - 7x^3 + 2x + 9$.",
    ans: ["-7"], num: -7, ansDisplay: "$-7$",
    steps: ["Hạng tử bậc cao nhất là $-7x^3$ nên hệ số cao nhất là $-7$."]
  },
  {
    id: "q-g7c3-5", cid: "g7-c3", d: 3, t: "essay",
    prompt: "Cho $A(x) = 3x^2 - 2x + 4$ và $B(x) = -x^2 + 2x + 5$. Tính $A(x) + B(x)$ và chứng tỏ đa thức tổng không có nghiệm.",
    ansDisplay: "$2x^2 + 9 > 0$ nên vô nghiệm",
    steps: [
      "$A(x) + B(x) = (3x^2 - x^2) + (-2x + 2x) + (4 + 5) = 2x^2 + 9$.",
      "Vì $2x^2 \\ge 0$ với mọi $x$ nên $2x^2 + 9 \\ge 9 > 0$. Vậy đa thức không có nghiệm."
    ],
    rubric: makeRubric("Cộng đúng A(x) + B(x) = 2x² + 9", ["2x", "9"], "Lập luận 2x² ≥ 0 ⇒ 2x² + 9 > 0", ["≥ 0", "> 0", "vô nghiệm"], "vô nghiệm")
  },
  {
    id: "q-g7c3-6", cid: "g7-c3", d: 4, t: "handwriting",
    prompt: "Tìm giá trị của $m$ để đa thức $P(x) = x^2 - mx + 6$ nhận $x = 2$ làm nghiệm.",
    num: 5, ansDisplay: "$m = 5$",
    steps: [
      "Vì $x = 2$ là nghiệm nên $P(2) = 0$.",
      "$2^2 - 2m + 6 = 0 \\Rightarrow 10 - 2m = 0 \\Rightarrow m = 5$."
    ],
    rubric: makeRubric("Thay x = 2 vào P(x) = 0", ["p(2) = 0", "4 - 2m + 6"], "Giải phương trình tìm m = 5", ["10", "2m"], "5")
  },

  // ==================== LỚP 7 - CHƯƠNG 4: GÓC & ĐƯỜNG THẲNG SONG SONG ====================
  {
    id: "q-g7c4-1", cid: "g7-c4", d: 1, t: "mcq",
    prompt: "Hai góc kề bù có tổng số đo bằng:",
    options: ["$90^\\circ$", "$120^\\circ$", "$180^\\circ$", "$360^\\circ$"], correct: 2, num: 180, ansDisplay: "$180^\\circ$",
    steps: ["Theo định nghĩa, hai góc kề bù có tổng bằng $180^\\circ$."]
  },
  {
    id: "q-g7c4-2", cid: "g7-c4", d: 1, t: "short_answer",
    prompt: "Hai góc đối đỉnh, biết một góc bằng $58^\\circ$. Hỏi góc còn lại bằng bao nhiêu độ?",
    ans: ["58"], num: 58, ansDisplay: "$58^\\circ$",
    steps: ["Hai góc đối đỉnh thì bằng nhau nên góc còn lại bằng $58^\\circ$."]
  },
  {
    id: "q-g7c4-3", cid: "g7-c4", d: 2, t: "mcq", diagramId: "parallel-lines",
    prompt: "Cho $a // b$, đường thẳng $c$ cắt $a, b$. Trong một cặp góc so le trong, một góc bằng $72^\\circ$. Góc kia của cặp đó bằng:",
    options: ["$18^\\circ$", "$72^\\circ$", "$108^\\circ$", "$144^\\circ$"], correct: 1, num: 72, ansDisplay: "$72^\\circ$",
    steps: ["Hai đường thẳng song song tạo ra hai góc so le trong bằng nhau."]
  },
  {
    id: "q-g7c4-4", cid: "g7-c4", d: 2, t: "short_answer",
    prompt: "Cho $\\widehat{xOy} = 136^\\circ$, tia $Ot$ là tia phân giác của $\\widehat{xOy}$. Tính $\\widehat{xOt}$ (độ).",
    ans: ["68"], num: 68, ansDisplay: "$68^\\circ$",
    steps: ["$\\widehat{xOt} = 136^\\circ : 2 = 68^\\circ$."]
  },
  {
    id: "q-g7c4-5", cid: "g7-c4", d: 3, t: "essay",
    prompt: "Cho hai góc kề bù $\\widehat{xOy}$ và $\\widehat{yOz}$ biết $\\widehat{xOy} = 60^\\circ$. Vẽ tia phân giác $Om$ của $\\widehat{yOz}$. Tính số đo $\\widehat{xOm}$.",
    num: 120, ansDisplay: "$120^\\circ$",
    steps: [
      "Vì kề bù nên $\\widehat{yOz} = 180^\\circ - 60^\\circ = 120^\\circ$.",
      "Vì $Om$ là phân giác $\\widehat{yOz}$ nên $\\widehat{yOm} = 60^\\circ$.",
      "Suy ra $\\widehat{xOm} = \\widehat{xOy} + \\widehat{yOm} = 60^\\circ + 60^\\circ = 120^\\circ$."
    ],
    rubric: makeRubric("Tính đúng góc yOz = 120°", ["120", "180 - 60"], "Tính góc yOm = 60° và cộng ra xOm = 120°", ["60", "60 + 60"], "120")
  },
  {
    id: "q-g7c4-6", cid: "g7-c4", d: 4, t: "handwriting",
    prompt: "Chứng minh rằng hai tia phân giác của hai góc kề bù thì vuông góc với nhau (vẽ hình và viết tay chứng minh).",
    num: 90, ansDisplay: "Góc giữa hai tia phân giác bằng $90^\\circ$",
    steps: [
      "Gọi $Om, On$ là phân giác của hai góc kề bù $\\widehat{xOy}, \\widehat{yOz}$.",
      "$\\widehat{mOn} = \\frac{1}{2}\\widehat{xOy} + \\frac{1}{2}\\widehat{yOz} = \\frac{1}{2}(\\widehat{xOy} + \\widehat{yOz}) = \\frac{1}{2} \\cdot 180^\\circ = 90^\\circ$.",
      "Vậy $Om \\perp On$."
    ],
    rubric: makeRubric("Vẽ đúng hình hai góc kề bù và hai tia phân giác", ["phân giác", "180"], "Chứng minh mOn = 1/2 · 180° = 90°", ["90", "1/2"], "90")
  },

  // ==================== LỚP 7 - CHƯƠNG 5: TAM GIÁC ====================
  {
    id: "q-g7c5-1", cid: "g7-c5", d: 1, t: "mcq", diagramId: "triangle-basic",
    prompt: "Cho $\\triangle ABC$ có $\\widehat{A} = 50^\\circ, \\widehat{B} = 60^\\circ$. Số đo $\\widehat{C}$ là:",
    options: ["$60^\\circ$", "$70^\\circ$", "$80^\\circ$", "$90^\\circ$"], correct: 1, num: 70, ansDisplay: "$70^\\circ$",
    steps: ["$\\widehat{C} = 180^\\circ - 50^\\circ - 60^\\circ = 70^\\circ$."]
  },
  {
    id: "q-g7c5-2", cid: "g7-c5", d: 1, t: "short_answer",
    prompt: "Tam giác đều có mỗi góc bằng bao nhiêu độ?",
    ans: ["60"], num: 60, ansDisplay: "$60^\\circ$",
    steps: ["$180^\\circ : 3 = 60^\\circ$."]
  },
  {
    id: "q-g7c5-3", cid: "g7-c5", d: 2, t: "mcq",
    prompt: "Bộ ba độ dài nào sau đây có thể là độ dài ba cạnh của một tam giác?",
    options: ["$2\\text{ cm}, 3\\text{ cm}, 5\\text{ cm}$", "$3\\text{ cm}, 4\\text{ cm}, 6\\text{ cm}$", "$1\\text{ cm}, 2\\text{ cm}, 4\\text{ cm}$", "$4\\text{ cm}, 5\\text{ cm}, 10\\text{ cm}$"], correct: 1, ansDisplay: "$3\\text{ cm}, 4\\text{ cm}, 6\\text{ cm}$",
    steps: ["Theo bất đẳng thức tam giác: $3 + 4 = 7 > 6$ thỏa mãn."]
  },
  {
    id: "q-g7c5-4", cid: "g7-c5", d: 2, t: "short_answer",
    prompt: "Cho $\\triangle ABC$ có trung tuyến $AM = 15\\text{ cm}$ và trọng tâm $G$. Tính $AG$ (cm).",
    ans: ["10"], num: 10, ansDisplay: "$10\\text{ cm}$",
    steps: ["$AG = \\frac{2}{3} AM = 10\\text{ cm}$."]
  },
  {
    id: "q-g7c5-5", cid: "g7-c5", d: 3, t: "essay", diagramId: "triangle-basic",
    prompt: "Cho $\\triangle ABC$ cân tại $A$ có $\\widehat{B} = 65^\\circ$. Tính số đo góc $\\widehat{A}$.",
    num: 50, ansDisplay: "$50^\\circ$",
    steps: [
      "Vì $\\triangle ABC$ cân tại $A$ nên $\\widehat{C} = \\widehat{B} = 65^\\circ$.",
      "$\\widehat{A} = 180^\\circ - (65^\\circ + 65^\\circ) = 50^\\circ$."
    ],
    rubric: makeRubric("Nêu đúng góc C = góc B = 65°", ["65", "cân"], "Áp dụng tổng 3 góc tam giác = 180°", ["180", "130"], "50")
  },
  {
    id: "q-g7c5-6", cid: "g7-c5", d: 4, t: "handwriting", diagramId: "triangle-basic",
    prompt: "Cho $\\triangle ABC$ cân tại $A$, $M$ là trung điểm $BC$. Vẽ hình và chứng minh $AM \\perp BC$.",
    ansDisplay: "$AM \\perp BC$ (đpcm)",
    steps: [
      "Xét $\\triangle AMB$ và $\\triangle AMC$ có $AB = AC$, $MB = MC$, $AM$ chung.",
      "Suy ra $\\triangle AMB = \\triangle AMC$ (c.c.c) $\\Rightarrow \\widehat{AMB} = \\widehat{AMC}$.",
      "Mà $\\widehat{AMB} + \\widehat{AMC} = 180^\\circ$ nên $\\widehat{AMB} = 90^\\circ \\Rightarrow AM \\perp BC$."
    ],
    rubric: makeRubric("Chứng minh ΔAMB = ΔAMC theo trường hợp c.c.c", ["c.c.c", "ab = ac"], "Suy ra hai góc kề bù bằng nhau nên bằng 90°", ["90", "kề bù"], "90")
  },

  // ==================== LỚP 8 - CHƯƠNG 1: HẰNG ĐẲNG THỨC ====================
  {
    id: "q-g8c1-1", cid: "g8-c1", d: 1, t: "mcq",
    prompt: "Khai triển $(x + 3)^2$ ta được:",
    options: ["$x^2 + 9$", "$x^2 + 3x + 9$", "$x^2 + 6x + 9$", "$x^2 - 6x + 9$"], correct: 2, ansDisplay: "$x^2 + 6x + 9$",
    steps: ["$(x + 3)^2 = x^2 + 2 \\cdot x \\cdot 3 + 3^2 = x^2 + 6x + 9$."]
  },
  {
    id: "q-g8c1-2", cid: "g8-c1", d: 1, t: "short_answer",
    prompt: "Tính nhanh $51^2 - 49^2$.",
    ans: ["200"], num: 200, ansDisplay: "$200$",
    steps: ["$(51 - 49)(51 + 49) = 2 \\cdot 100 = 200$."]
  },
  {
    id: "q-g8c1-3", cid: "g8-c1", d: 2, t: "mcq",
    prompt: "Phân tích đa thức $x^2 - 16$ thành nhân tử:",
    options: ["$(x - 4)^2$", "$(x + 4)^2$", "$(x - 4)(x + 4)$", "$(x - 8)(x + 2)$"], correct: 2, ansDisplay: "$(x - 4)(x + 4)$",
    steps: ["$x^2 - 4^2 = (x - 4)(x + 4)$."]
  },
  {
    id: "q-g8c1-4", cid: "g8-c1", d: 2, t: "short_answer",
    prompt: "Tính giá trị biểu thức $A = x^2 - 4x + 4$ tại $x = 102$.",
    ans: ["10000"], num: 10000, ansDisplay: "$10\\,000$",
    steps: ["$A = (x - 2)^2 = (102 - 2)^2 = 100^2 = 10\\,000$."]
  },
  {
    id: "q-g8c1-5", cid: "g8-c1", d: 3, t: "essay",
    prompt: "Tìm $x$ biết $x^2 - 6x + 9 = 0$.",
    num: 3, ansDisplay: "$x = 3$",
    steps: [
      "Nhận dạng hằng đẳng thức: $x^2 - 6x + 9 = (x - 3)^2$.",
      "Suy ra $(x - 3)^2 = 0 \\Leftrightarrow x - 3 = 0 \\Leftrightarrow x = 3$."
    ],
    rubric: makeRubric("Đưa về hằng đẳng thức (x - 3)² = 0", ["(x - 3)", "(x-3)"], "Giải ra x = 3", ["x - 3 = 0"], "3")
  },
  {
    id: "q-g8c1-6", cid: "g8-c1", d: 4, t: "handwriting",
    prompt: "Tìm giá trị nhỏ nhất của đa thức $P(x) = x^2 - 8x + 21$ (trình bày viết tay).",
    num: 5, ansDisplay: "$\\min P = 5$ khi $x = 4$",
    steps: [
      "Tách hằng đẳng thức: $P(x) = (x^2 - 8x + 16) + 5 = (x - 4)^2 + 5$.",
      "Vì $(x - 4)^2 \\ge 0$ nên $P(x) \\ge 5$. Dấu bằng khi $x = 4$."
    ],
    rubric: makeRubric("Tách đúng (x - 4)² + 5", ["(x - 4)", "16", "5"], "Lập luận (x - 4)² ≥ 0 ⇒ min P = 5 tại x = 4", ["x = 4"], "5")
  },

  // ==================== LỚP 8 - CHƯƠNG 2: PHÂN THỨC ĐẠI SỐ ====================
  {
    id: "q-g8c2-1", cid: "g8-c2", d: 1, t: "mcq",
    prompt: "Điều kiện xác định của phân thức $\\frac{x + 1}{x - 5}$ là:",
    options: ["$x \\neq -1$", "$x \\neq 5$", "$x \\neq -5$", "$x \\neq 0$"], correct: 1, ansDisplay: "$x \\neq 5$",
    steps: ["Mẫu thức khác $0$: $x - 5 \\neq 0 \\Leftrightarrow x \\neq 5$."]
  },
  {
    id: "q-g8c2-2", cid: "g8-c2", d: 1, t: "short_answer",
    prompt: "Tính giá trị phân thức $\\frac{x^2 - 1}{x - 1}$ tại $x = 9$.",
    ans: ["10"], num: 10, ansDisplay: "$10$",
    steps: ["Rút gọn thành $x + 1$. Tại $x = 9$ ta được $10$."]
  },
  {
    id: "q-g8c2-3", cid: "g8-c2", d: 2, t: "mcq",
    prompt: "Rút gọn phân thức $\\frac{6x^2 y}{9x y^2}$ ta được:",
    options: ["$\\frac{2x}{3y}$", "$\\frac{3x}{2y}$", "$\\frac{2y}{3x}$", "$\\frac{2}{3}$"], correct: 0, ansDisplay: "$\\frac{2x}{3y}$",
    steps: ["Chia cả tử và mẫu cho $3xy$ được $\\frac{2x}{3y}$."]
  },
  {
    id: "q-g8c2-4", cid: "g8-c2", d: 2, t: "short_answer",
    prompt: "Tính giá trị $Q = \\frac{2x}{x + 3} + \\frac{6}{x + 3}$ tại $x = 100$.",
    ans: ["2"], num: 2, ansDisplay: "$2$",
    steps: ["$Q = \\frac{2x + 6}{x + 3} = \\frac{2(x + 3)}{x + 3} = 2$ (không phụ thuộc $x$)."]
  },
  {
    id: "q-g8c2-5", cid: "g8-c2", d: 3, t: "essay",
    prompt: "Rút gọn biểu thức $A = \\frac{x^2 - 4}{x^2 + 4x + 4}$ ($x \\neq -2$) rồi tính giá trị của $A$ tại $x = 6$.",
    num: 0.5, ansDisplay: "$A = \\frac{x - 2}{x + 2}$; tại $x = 6$ thì $A = \\frac{1}{2}$",
    steps: [
      "$A = \\frac{(x - 2)(x + 2)}{(x + 2)^2} = \\frac{x - 2}{x + 2}$.",
      "Tại $x = 6$: $A = \\frac{6 - 2}{6 + 2} = \\frac{4}{8} = \\frac{1}{2}$."
    ],
    rubric: makeRubric("Phân tích tử (x-2)(x+2) và mẫu (x+2)²", ["x - 2", "x + 2"], "Rút gọn thành (x-2)/(x+2) và thay x = 6", ["4/8", "1/2", "0.5"], "1/2")
  },
  {
    id: "q-g8c2-6", cid: "g8-c2", d: 4, t: "handwriting",
    prompt: "Tìm các giá trị nguyên của $x$ để phân thức $B = \\frac{5}{x - 2}$ nhận giá trị nguyên.",
    ansDisplay: "$x \\in \\{-3; 1; 3; 7\\}$",
    steps: [
      "Để $B \\in \\mathbb{Z}$ thì $x - 2 \\in \\text{Ư}(5) = \\{-5; -1; 1; 5\\}$.",
      "Giải từng giá trị: $x \\in \\{-3; 1; 3; 7\\}$."
    ],
    rubric: makeRubric("Lập luận x - 2 thuộc Ư(5)", ["ư(5)", "±1", "±5"], "Tìm đủ 4 giá trị x ∈ {-3; 1; 3; 7}", ["-3", "7"], "7")
  },

  // ==================== LỚP 8 - CHƯƠNG 3: HÀM SỐ & PHƯƠNG TRÌNH BẬC NHẤT ====================
  {
    id: "q-g8c3-1", cid: "g8-c3", d: 1, t: "mcq", diagramId: "linear-graph",
    prompt: "Hệ số góc của đường thẳng $y = 3x - 5$ là:",
    options: ["$-5$", "$3$", "$5$", "$-3$"], correct: 1, num: 3, ansDisplay: "$3$",
    steps: ["Hàm số $y = ax + b$ có hệ số góc là $a = 3$."]
  },
  {
    id: "q-g8c3-2", cid: "g8-c3", d: 1, t: "short_answer",
    prompt: "Nghiệm của phương trình $5x - 15 = 0$ là $x =$ ?",
    ans: ["3"], num: 3, ansDisplay: "$3$",
    steps: ["$5x = 15 \\Rightarrow x = 3$."]
  },
  {
    id: "q-g8c3-3", cid: "g8-c3", d: 2, t: "mcq", diagramId: "linear-graph",
    prompt: "Đường thẳng $y = 2x + 1$ song song với đường thẳng nào sau đây?",
    options: ["$y = -2x + 1$", "$y = 2x - 7$", "$y = x + 1$", "$y = 2x + 1$"], correct: 1, ansDisplay: "$y = 2x - 7$",
    steps: ["Hai đường thẳng song song khi $a = a' = 2$ và $b \\neq b'$ ($1 \\neq -7$)."]
  },
  {
    id: "q-g8c3-4", cid: "g8-c3", d: 2, t: "short_answer",
    prompt: "Tìm hoành độ giao điểm của đường thẳng $y = 4x - 8$ với trục hoành $Ox$.",
    ans: ["2"], num: 2, ansDisplay: "$2$",
    steps: ["Cho $y = 0 \\Rightarrow 4x - 8 = 0 \\Rightarrow x = 2$."]
  },
  {
    id: "q-g8c3-5", cid: "g8-c3", d: 3, t: "essay",
    prompt: "Giải phương trình $3(x - 2) + 4 = 2x + 5$.",
    num: 7, ansDisplay: "$x = 7$",
    steps: [
      "Nhân phá ngoặc: $3x - 6 + 4 = 2x + 5 \\Leftrightarrow 3x - 2 = 2x + 5$.",
      "Chuyển vế: $3x - 2x = 5 + 2 \\Leftrightarrow x = 7$."
    ],
    rubric: makeRubric("Nhân phá ngoặc đúng 3x - 6 + 4", ["3x - 6", "3x - 2"], "Chuyển vế giải đúng x = 7", ["5 + 2"], "7")
  },
  {
    id: "q-g8c3-6", cid: "g8-c3", d: 4, t: "handwriting", diagramId: "linear-graph",
    prompt: "Tìm hàm số bậc nhất $y = ax + b$ biết đồ thị của nó đi qua điểm $A(1; 5)$ và song song với đường thẳng $y = 2x - 3$.",
    ansDisplay: "$y = 2x + 3$",
    steps: [
      "Vì song song với $y = 2x - 3$ nên $a = 2, b \\neq -3$.",
      "Đi qua $A(1; 5)$ nên $5 = 2 \\cdot 1 + b \\Rightarrow b = 3$ (thỏa mãn).",
      "Vậy hàm số là $y = 2x + 3$."
    ],
    rubric: makeRubric("Suy ra a = 2, b ≠ -3 từ tính song song", ["a = 2"], "Thay tọa độ A(1;5) tìm được b = 3", ["b = 3", "2x + 3"], "3")
  },

  // ==================== LỚP 8 - CHƯƠNG 4: TỨ GIÁC & THALÈS ====================
  {
    id: "q-g8c4-1", cid: "g8-c4", d: 1, t: "mcq",
    prompt: "Tổng số đo bốn góc của một tứ giác bằng:",
    options: ["$180^\\circ$", "$270^\\circ$", "$360^\\circ$", "$540^\\circ$"], correct: 2, num: 360, ansDisplay: "$360^\\circ$",
    steps: ["Tổng 4 góc trong tứ giác luôn bằng $360^\\circ$."]
  },
  {
    id: "q-g8c4-2", cid: "g8-c4", d: 1, t: "short_answer", diagramId: "thales",
    prompt: "Đường trung bình $MN$ của $\\triangle ABC$ ứng với cạnh đáy $BC = 18\\text{ cm}$ có độ dài bao nhiêu cm?",
    ans: ["9"], num: 9, ansDisplay: "$9\\text{ cm}$",
    steps: ["$MN = \\frac{1}{2} BC = 9\\text{ cm}$."]
  },
  {
    id: "q-g8c4-3", cid: "g8-c4", d: 2, t: "mcq", diagramId: "thales",
    prompt: "Cho $\\triangle ABC$ có $MN // BC$ ($M \\in AB, N \\in AC$). Biết $AM = 3, MB = 6, AN = 4$. Độ dài $NC$ là:",
    options: ["$6$", "$8$", "$9$", "$12$"], correct: 1, num: 8, ansDisplay: "$8$",
    steps: ["Theo Thalès: $\\frac{3}{6} = \\frac{4}{NC} \\Rightarrow NC = 8$."]
  },
  {
    id: "q-g8c4-4", cid: "g8-c4", d: 2, t: "short_answer",
    prompt: "Tứ giác $ABCD$ có $\\widehat{A} = 80^\\circ, \\widehat{B} = 110^\\circ, \\widehat{C} = 70^\\circ$. Tính $\\widehat{D}$ (độ).",
    ans: ["100"], num: 100, ansDisplay: "$100^\\circ$",
    steps: ["$\\widehat{D} = 360^\\circ - (80^\\circ + 110^\\circ + 70^\\circ) = 100^\\circ$."]
  },
  {
    id: "q-g8c4-5", cid: "g8-c4", d: 3, t: "essay", diagramId: "thales",
    prompt: "Cho $\\triangle ABC$ có $MN // BC$ ($M \\in AB, N \\in AC$), biết $AM = 4\\text{ cm}, AB = 12\\text{ cm}, BC = 15\\text{ cm}$. Tính độ dài $MN$.",
    num: 5, ansDisplay: "$5\\text{ cm}$",
    steps: [
      "Theo hệ quả định lý Thalès: $\\frac{AM}{AB} = \\frac{MN}{BC}$.",
      "Thay số: $\\frac{4}{12} = \\frac{MN}{15} \\Rightarrow MN = \\frac{4 \\cdot 15}{12} = 5\\text{ cm}$."
    ],
    rubric: makeRubric("Áp dụng hệ quả Thalès AM/AB = MN/BC", ["thalès", "thales", "mn/bc"], "Thay số tính đúng MN = 5 cm", ["4/12", "15"], "5")
  },
  {
    id: "q-g8c4-6", cid: "g8-c4", d: 4, t: "handwriting",
    prompt: "Cho tứ giác $ABCD$. Gọi $M, N, P, Q$ lần lượt là trung điểm $AB, BC, CD, DA$. Vẽ hình và chứng minh $MNPQ$ là hình bình hành.",
    ansDisplay: "$MNPQ$ là hình bình hành (đpcm)",
    steps: [
      "Trong $\\triangle ABC$, $MN$ là đường trung bình nên $MN // AC$ và $MN = \\frac{1}{2}AC$.",
      "Trong $\\triangle ADC$, $PQ$ là đường trung bình nên $PQ // AC$ và $PQ = \\frac{1}{2}AC$.",
      "Suy ra $MN // PQ$ và $MN = PQ$, nên $MNPQ$ là hình bình hành."
    ],
    rubric: makeRubric("Chứng minh MN // AC và MN = 1/2 AC", ["trung bình", "ac"], "Chứng minh PQ // AC và PQ = 1/2 AC ⇒ MNPQ là hình bình hành", ["song song", "hình bình hành"], "hình bình hành")
  },

  // ==================== LỚP 8 - CHƯƠNG 5: TAM GIÁC ĐỒNG DẠNG & PYTHAGORE ====================
  {
    id: "q-g8c5-1", cid: "g8-c5", d: 1, t: "mcq", diagramId: "right-triangle",
    prompt: "Tam giác vuông có hai cạnh góc vuông $5\\text{ cm}$ và $12\\text{ cm}$ thì cạnh huyền dài:",
    options: ["$13\\text{ cm}$", "$14\\text{ cm}$", "$15\\text{ cm}$", "$17\\text{ cm}$"], correct: 0, num: 13, ansDisplay: "$13\\text{ cm}$",
    steps: ["$c = \\sqrt{5^2 + 12^2} = \\sqrt{169} = 13\\text{ cm}$."]
  },
  {
    id: "q-g8c5-2", cid: "g8-c5", d: 1, t: "short_answer",
    prompt: "Cho $\\triangle ABC \\sim \\triangle DEF$ với tỉ số đồng dạng $k = 2$. Biết chu vi $\\triangle DEF$ là $18\\text{ cm}$, tính chu vi $\\triangle ABC$ (cm).",
    ans: ["36"], num: 36, ansDisplay: "$36\\text{ cm}$",
    steps: ["Tỉ số chu vi bằng tỉ số đồng dạng $k = 2$: $P_{ABC} = 2 \\cdot 18 = 36\\text{ cm}$."]
  },
  {
    id: "q-g8c5-3", cid: "g8-c5", d: 2, t: "mcq",
    prompt: "Nếu $\\triangle ABC \\sim \\triangle MNP$ theo tỉ số $k = \\frac{1}{3}$ thì tỉ số diện tích $\\frac{S_{ABC}}{S_{MNP}}$ bằng:",
    options: ["$\\frac{1}{3}$", "$\\frac{1}{6}$", "$\\frac{1}{9}$", "$3$"], correct: 2, ansDisplay: "$\\frac{1}{9}$",
    steps: ["Tỉ số diện tích bằng $k^2 = \\left(\\frac{1}{3}\\right)^2 = \\frac{1}{9}$."]
  },
  {
    id: "q-g8c5-4", cid: "g8-c5", d: 2, t: "short_answer", diagramId: "right-triangle",
    prompt: "Một chiếc thang dài $5\\text{ m}$ dựa vào tường, chân thang cách chân tường $3\\text{ m}$. Hỏi đầu thang chạm tường ở độ cao mấy mét?",
    ans: ["4"], num: 4, ansDisplay: "$4\\text{ m}$",
    steps: ["Theo Pythagore: $h = \\sqrt{5^2 - 3^2} = \\sqrt{16} = 4\\text{ m}$."]
  },
  {
    id: "q-g8c5-5", cid: "g8-c5", d: 3, t: "essay", diagramId: "right-triangle",
    prompt: "Cho $\\triangle ABC$ vuông tại $A$ có $AB = 9\\text{ cm}, AC = 12\\text{ cm}$, đường cao $AH$. Tính cạnh huyền $BC$ và đường cao $AH$.",
    num: 7.2, ansDisplay: "$BC = 15\\text{ cm}, AH = 7,2\\text{ cm}$",
    steps: [
      "Theo Pythagore: $BC = \\sqrt{9^2 + 12^2} = 15\\text{ cm}$.",
      "Từ diện tích tam giác: $AB \\cdot AC = BC \\cdot AH \\Rightarrow AH = \\frac{9 \\cdot 12}{15} = 7,2\\text{ cm}$."
    ],
    rubric: makeRubric("Tính đúng BC = 15 cm bằng Pythagore", ["15", "pythagore"], "Tính đúng AH = (9 · 12)/15 = 7,2 cm", ["7,2", "7.2"], "7.2")
  },
  {
    id: "q-g8c5-6", cid: "g8-c5", d: 4, t: "handwriting", diagramId: "right-triangle",
    prompt: "Cho $\\triangle ABC$ vuông tại $A$, đường cao $AH$. Vẽ hình và chứng minh $AB^2 = BH \\cdot BC$.",
    ansDisplay: "$AB^2 = BH \\cdot BC$ (đpcm)",
    steps: [
      "Xét $\\triangle HBA$ và $\\triangle ABC$ có $\\widehat{B}$ chung và $\\widehat{BHA} = \\widehat{BAC} = 90^\\circ$.",
      "Suy ra $\\triangle HBA \\sim \\triangle ABC$ (g.g).",
      "Do đó $\\frac{BH}{AB} = \\frac{AB}{BC} \\Rightarrow AB^2 = BH \\cdot BC$."
    ],
    rubric: makeRubric("Chứng minh ΔHBA ~ ΔABC (g.g)", ["g.g", "90"], "Lập đúng tỉ số BH/AB = AB/BC ⇒ AB² = BH·BC", ["bh/ab", "ab²"], "AB² = BH·BC")
  },

  // ==================== LỚP 9 - CHƯƠNG 1: HỆ PHƯƠNG TRÌNH ====================
  {
    id: "q-g9c1-1", cid: "g9-c1", d: 1, t: "mcq",
    prompt: "Nghiệm của hệ phương trình $\\begin{cases} x + y = 5 \\\\ x - y = 1 \\end{cases}$ là:",
    options: ["$(3; 2)$", "$(2; 3)$", "$(4; 1)$", "$(1; 4)$"], correct: 0, ansDisplay: "$(3; 2)$",
    steps: ["Cộng hai phương trình: $2x = 6 \\Rightarrow x = 3$, suy ra $y = 2$."]
  },
  {
    id: "q-g9c1-2", cid: "g9-c1", d: 1, t: "short_answer",
    prompt: "Cặp số $(2; y)$ là nghiệm của phương trình $3x + y = 10$. Tìm $y$.",
    ans: ["4"], num: 4, ansDisplay: "$4$",
    steps: ["$3 \\cdot 2 + y = 10 \\Rightarrow y = 4$."]
  },
  {
    id: "q-g9c1-3", cid: "g9-c1", d: 2, t: "mcq",
    prompt: "Nghiệm của hệ $\\begin{cases} 2x + y = 8 \\\\ x + y = 5 \\end{cases}$ có giá trị $x \\cdot y$ bằng:",
    options: ["$5$", "$6$", "$8$", "$9$"], correct: 1, num: 6, ansDisplay: "$6$",
    steps: ["Trừ hai phương trình: $x = 3 \\Rightarrow y = 2 \\Rightarrow x \\cdot y = 6$."]
  },
  {
    id: "q-g9c1-4", cid: "g9-c1", d: 2, t: "short_answer",
    prompt: "Tìm $x$ trong hệ phương trình $\\begin{cases} 3x - y = 7 \\\\ x + y = 5 \\end{cases}$.",
    ans: ["3"], num: 3, ansDisplay: "$3$",
    steps: ["Cộng hai phương trình: $4x = 12 \\Rightarrow x = 3$."]
  },
  {
    id: "q-g9c1-5", cid: "g9-c1", d: 3, t: "essay",
    prompt: "Một mảnh vườn hình chữ nhật có chu vi $40\\text{ m}$. Nếu tăng chiều dài thêm $4\\text{ m}$ và giảm chiều rộng $4\\text{ m}$ thì chiều dài mới gấp $4$ lần chiều rộng mới. Tính diện tích mảnh vườn ban đầu.",
    num: 96, ansDisplay: "$96\\text{ m}^2$",
    steps: [
      "Gọi chiều dài là $x$ ($\\text{m}$), chiều rộng là $y$ ($\\text{m}$), điều kiện $x > y > 4$.",
      "Nửa chu vi mảnh vườn là $x + y = 20$. Theo đề bài: $x + 4 = 4(y - 4) \\Leftrightarrow x - 4y = -20$.",
      "Trừ hai phương trình: $5y = 40 \\Rightarrow y = 8$, suy ra $x = 12$ (thỏa mãn). Diện tích mảnh vườn là $S = 12 \\cdot 8 = 96\\text{ m}^2$."
    ],
    rubric: makeRubric("Lập đúng hệ phương trình từ chu vi = 40 (x + y = 20)", ["20", "x + y"], "Giải đúng x, y và tính diện tích", ["diện tích"], "96")
  },
  {
    id: "q-g9c1-6", cid: "g9-c1", d: 4, t: "handwriting",
    prompt: "Giải hệ phương trình bằng phương pháp đặt ẩn phụ: $\\begin{cases} \\frac{1}{x} + \\frac{1}{y} = \\frac{5}{6} \\\\ \\frac{2}{x} - \\frac{1}{y} = \\frac{2}{3} \\end{cases}$ ($x, y \\neq 0$).",
    ansDisplay: "$(x; y) = (2; 3)$",
    steps: [
      "Đặt $u = \\frac{1}{x}, v = \\frac{1}{y}$. Hệ trở thành $u + v = \\frac{5}{6}$ và $2u - v = \\frac{2}{3}$.",
      "Cộng hai phương trình: $3u = \\frac{9}{6} = \\frac{3}{2} \\Rightarrow u = \\frac{1}{2} \\Rightarrow x = 2$.",
      "Suy ra $v = \\frac{5}{6} - \\frac{1}{2} = \\frac{1}{3} \\Rightarrow y = 3$."
    ],
    rubric: makeRubric("Đặt ẩn phụ u = 1/x, v = 1/y", ["1/x", "1/y"], "Giải ra u = 1/2, v = 1/3 ⇒ x = 2, y = 3", ["1/2", "1/3", "2"], "3")
  },

  // ==================== LỚP 9 - CHƯƠNG 2: CĂN BẬC HAI & CĂN BẬC BA ====================
  {
    id: "q-g9c2-1", cid: "g9-c2", d: 1, t: "mcq",
    prompt: "Biểu thức $\\sqrt{x - 4}$ xác định khi và chỉ khi:",
    options: ["$x > 4$", "$x \\ge 4$", "$x \\le 4$", "$x \\neq 4$"], correct: 1, ansDisplay: "$x \\ge 4$",
    steps: ["Biểu thức dưới dấu căn không âm: $x - 4 \\ge 0 \\Leftrightarrow x \\ge 4$."]
  },
  {
    id: "q-g9c2-2", cid: "g9-c2", d: 1, t: "short_answer",
    prompt: "Tính $\\sqrt[3]{27} + \\sqrt{16}$.",
    ans: ["7"], num: 7, ansDisplay: "$7$",
    steps: ["$\\sqrt[3]{27} = 3$ và $\\sqrt{16} = 4$, tổng bằng $7$."]
  },
  {
    id: "q-g9c2-3", cid: "g9-c2", d: 2, t: "mcq",
    prompt: "Rút gọn biểu thức $\\sqrt{12} + \\sqrt{27} - \\sqrt{48}$ ta được:",
    options: ["$\\sqrt{3}$", "$2\\sqrt{3}$", "$3\\sqrt{3}$", "$0$"], correct: 0, ansDisplay: "$\\sqrt{3}$",
    steps: ["$2\\sqrt{3} + 3\\sqrt{3} - 4\\sqrt{3} = \\sqrt{3}$."]
  },
  {
    id: "q-g9c2-4", cid: "g9-c2", d: 2, t: "short_answer",
    prompt: "Giải phương trình $\\sqrt{2x + 1} = 5$. Tìm $x$.",
    ans: ["12"], num: 12, ansDisplay: "$12$",
    steps: ["Bình phương hai vế: $2x + 1 = 25 \\Rightarrow 2x = 24 \\Rightarrow x = 12$."]
  },
  {
    id: "q-g9c2-5", cid: "g9-c2", d: 3, t: "essay",
    prompt: "Rút gọn biểu thức $P = \\sqrt{(3 - \\sqrt{10})^2} + \\sqrt{10}$.",
    ansDisplay: "$2\\sqrt{10} - 3$",
    steps: [
      "$\\sqrt{(3 - \\sqrt{10})^2} = |3 - \\sqrt{10}|$.",
      "Vì $\\sqrt{10} > \\sqrt{9} = 3$ nên $|3 - \\sqrt{10}| = \\sqrt{10} - 3$.",
      "Suy ra $P = \\sqrt{10} - 3 + \\sqrt{10} = 2\\sqrt{10} - 3$."
    ],
    rubric: makeRubric("Áp dụng √(A²) = |A|", ["|3 -", "giá trị tuyệt đối"], "Phá dấu trị tuyệt đối đúng: √10 - 3", ["√10 - 3"], "2√10 - 3")
  },
  {
    id: "q-g9c2-6", cid: "g9-c2", d: 4, t: "handwriting",
    prompt: "Trục căn thức ở mẫu và rút gọn: $A = \\frac{1}{\\sqrt{5} - 2} - \\frac{1}{\\sqrt{5} + 2}$.",
    num: 4, ansDisplay: "$4$",
    steps: [
      "$\\frac{1}{\\sqrt{5} - 2} = \\frac{\\sqrt{5} + 2}{5 - 4} = \\sqrt{5} + 2$.",
      "$\\frac{1}{\\sqrt{5} + 2} = \\frac{\\sqrt{5} - 2}{5 - 4} = \\sqrt{5} - 2$.",
      "Suy ra $A = (\\sqrt{5} + 2) - (\\sqrt{5} - 2) = 4$."
    ],
    rubric: makeRubric("Nhân liên hợp đúng hai phân thức", ["√5 + 2", "√5 - 2"], "Trừ hai biểu thức còn kết quả = 4", ["5 - 4"], "4")
  },

  // ==================== LỚP 9 - CHƯƠNG 3: PARABOL & PHƯƠNG TRÌNH BẬC HAI ====================
  {
    id: "q-g9c3-1", cid: "g9-c3", d: 1, t: "mcq", diagramId: "parabola",
    prompt: "Đồ thị hàm số $y = 2x^2$ đi qua điểm nào sau đây?",
    options: ["$(1; 1)$", "$(2; 4)$", "$(2; 8)$", "$(-1; -2)$"], correct: 2, ansDisplay: "$(2; 8)$",
    steps: ["Thay $x = 2$: $y = 2 \\cdot 2^2 = 8$."]
  },
  {
    id: "q-g9c3-2", cid: "g9-c3", d: 1, t: "short_answer",
    prompt: "Tính biệt thức $\\Delta$ của phương trình $x^2 - 6x + 5 = 0$.",
    ans: ["16"], num: 16, ansDisplay: "$16$",
    steps: ["$\\Delta = (-6)^2 - 4 \\cdot 1 \\cdot 5 = 36 - 20 = 16$."]
  },
  {
    id: "q-g9c3-3", cid: "g9-c3", d: 2, t: "mcq",
    prompt: "Tổng và tích hai nghiệm của phương trình $x^2 - 8x + 15 = 0$ lần lượt là:",
    options: ["$-8$ và $15$", "$8$ và $15$", "$8$ và $-15$", "$15$ và $8$"], correct: 1, ansDisplay: "$8$ và $15$",
    steps: ["Theo Vi-ét: $x_1 + x_2 = -\\frac{-8}{1} = 8$, $x_1 x_2 = \\frac{15}{1} = 15$."]
  },
  {
    id: "q-g9c3-4", cid: "g9-c3", d: 2, t: "short_answer",
    prompt: "Gọi $x_1, x_2$ là hai nghiệm của $x^2 - 5x + 4 = 0$. Tính $x_1^2 + x_2^2$.",
    ans: ["17"], num: 17, ansDisplay: "$17$",
    steps: ["$x_1^2 + x_2^2 = (x_1 + x_2)^2 - 2x_1 x_2 = 5^2 - 2 \\cdot 4 = 17$."]
  },
  {
    id: "q-g9c3-5", cid: "g9-c3", d: 3, t: "essay", diagramId: "parabola",
    prompt: "Giải phương trình bậc hai $2x^2 - 7x + 3 = 0$ bằng công thức nghiệm.",
    ansDisplay: "$x_1 = 3; x_2 = \\frac{1}{2}$",
    steps: [
      "Tính $\\Delta = (-7)^2 - 4 \\cdot 2 \\cdot 3 = 49 - 24 = 25 > 0$, $\\sqrt{\\Delta} = 5$.",
      "$x_1 = \\frac{7 + 5}{4} = 3$; $x_2 = \\frac{7 - 5}{4} = \\frac{1}{2}$."
    ],
    rubric: makeRubric("Tính đúng Δ = 25 > 0", ["25", "49 - 24"], "Tính đúng hai nghiệm x₁ = 3 và x₂ = 1/2", ["3", "1/2", "0.5"], "3")
  },
  {
    id: "q-g9c3-6", cid: "g9-c3", d: 4, t: "handwriting", diagramId: "parabola",
    prompt: "Cho phương trình $x^2 - 2(m + 1)x + m^2 = 0$. Tìm $m$ để phương trình có hai nghiệm phân biệt $x_1, x_2$ thỏa mãn $x_1 + x_2 + x_1 x_2 = 5$.",
    num: 1, ansDisplay: "$m = 1$",
    steps: [
      "Điều kiện 2 nghiệm phân biệt: $\\Delta' = (m+1)^2 - m^2 = 2m + 1 > 0 \\Leftrightarrow m > -\\frac{1}{2}$.",
      "Theo Vi-ét: $x_1 + x_2 = 2m + 2$, $x_1 x_2 = m^2$.",
      "Thay vào: $m^2 + 2m + 2 = 5 \\Leftrightarrow m^2 + 2m - 3 = 0 \\Leftrightarrow m = 1$ (nhận) hoặc $m = -3$ (loại)."
    ],
    rubric: makeRubric("Tìm đúng điều kiện Δ' = 2m + 1 > 0", ["2m + 1", "-1/2"], "Lập phương trình m² + 2m - 3 = 0 và đối chiếu điều kiện nhận m = 1", ["m² + 2m", "-3"], "1")
  },

  // ==================== LỚP 9 - CHƯƠNG 4: HỆ THỨC LƯỢNG TAM GIÁC VUÔNG ====================
  {
    id: "q-g9c4-1", cid: "g9-c4", d: 1, t: "mcq", diagramId: "right-triangle",
    prompt: "Giá trị của $\\sin 30^\\circ$ bằng:",
    options: ["$\\frac{1}{2}$", "$\\frac{\\sqrt{2}}{2}$", "$\\frac{\\sqrt{3}}{2}$", "$1$"], correct: 0, num: 0.5, ansDisplay: "$\\frac{1}{2}$",
    steps: ["Bảng tỉ số lượng giác góc đặc biệt: $\\sin 30^\\circ = \\frac{1}{2}$."]
  },
  {
    id: "q-g9c4-2", cid: "g9-c4", d: 1, t: "short_answer",
    prompt: "Tính giá trị biểu thức $E = \\sin^2 25^\\circ + \\cos^2 25^\\circ$.",
    ans: ["1"], num: 1, ansDisplay: "$1$",
    steps: ["Áp dụng hệ thức $\\sin^2 \\alpha + \\cos^2 \\alpha = 1$."]
  },
  {
    id: "q-g9c4-3", cid: "g9-c4", d: 2, t: "mcq", diagramId: "right-triangle",
    prompt: "Cho $\\triangle ABC$ vuông tại $A$ có $AB = 6, AC = 8, BC = 10$. Giá trị $\\cos B$ bằng:",
    options: ["$0,6$", "$0,75$", "$0,8$", "$1,25$"], correct: 0, num: 0.6, ansDisplay: "$0,6$",
    steps: ["$\\cos B = \\frac{\\text{kề}}{\\text{huyền}} = \\frac{AB}{BC} = \\frac{6}{10} = 0,6$."]
  },
  {
    id: "q-g9c4-4", cid: "g9-c4", d: 2, t: "short_answer",
    prompt: "Tính $\\tan 45^\\circ + \\cot 45^\\circ$.",
    ans: ["2"], num: 2, ansDisplay: "$2$",
    steps: ["$\\tan 45^\\circ = 1$ và $\\cot 45^\\circ = 1$, tổng bằng $2$."]
  },
  {
    id: "q-g9c4-5", cid: "g9-c4", d: 3, t: "essay", diagramId: "right-triangle",
    prompt: "Một cột đèn cao $6\\text{ m}$ có bóng trên mặt đất dài $6\\sqrt{3}\\text{ m}$. Tính góc tạo bởi tia nắng mặt trời với mặt đất.",
    num: 30, ansDisplay: "$30^\\circ$",
    steps: [
      "Gọi góc cần tìm là $\\alpha$. Ta có $\\tan \\alpha = \\frac{6}{6\\sqrt{3}} = \\frac{1}{\\sqrt{3}} = \\frac{\\sqrt{3}}{3}$.",
      "Suy ra $\\alpha = 30^\\circ$."
    ],
    rubric: makeRubric("Lập đúng tỉ số tan α = 6 / (6√3) = √3/3", ["tan", "√3/3", "1/√3"], "Suy ra góc α = 30°", ["30"], "30")
  },
  {
    id: "q-g9c4-6", cid: "g9-c4", d: 4, t: "handwriting", diagramId: "right-triangle",
    prompt: "Cho góc nhọn $\\alpha$ biết $\\sin \\alpha = \\frac{3}{5}$. Không dùng máy tính, tính $\\cos \\alpha$ và $\\tan \\alpha$.",
    ansDisplay: "$\\cos \\alpha = \\frac{4}{5}$, $\\tan \\alpha = \\frac{3}{4}$",
    steps: [
      "Vì $\\sin^2 \\alpha + \\cos^2 \\alpha = 1$ nên $\\cos^2 \\alpha = 1 - \\frac{9}{25} = \\frac{16}{25}$.",
      "Do $\\alpha$ nhọn nên $\\cos \\alpha = \\frac{4}{5}$.",
      "$\\tan \\alpha = \\frac{\\sin \\alpha}{\\cos \\alpha} = \\frac{3}{4}$."
    ],
    rubric: makeRubric("Tính đúng cos α = 4/5 từ sin² + cos² = 1", ["16/25", "4/5"], "Tính đúng tan α = sin α / cos α = 3/4", ["3/4"], "3/4")
  },

  // ==================== LỚP 9 - CHƯƠNG 5: ĐƯỜNG TRÒN ====================
  {
    id: "q-g9c5-1", cid: "g9-c5", d: 1, t: "mcq", diagramId: "circle-inscribed",
    prompt: "Góc nội tiếp chắn nửa đường tròn có số đo bằng:",
    options: ["$45^\\circ$", "$60^\\circ$", "$90^\\circ$", "$180^\\circ$"], correct: 2, num: 90, ansDisplay: "$90^\\circ$",
    steps: ["Góc nội tiếp chắn nửa đường tròn (cung $180^\\circ$) có số đo bằng $90^\\circ$."]
  },
  {
    id: "q-g9c5-2", cid: "g9-c5", d: 1, t: "short_answer",
    prompt: "Tứ giác $ABCD$ nội tiếp đường tròn có $\\widehat{B} = 85^\\circ$. Tính $\\widehat{D}$ (độ).",
    ans: ["95"], num: 95, ansDisplay: "$95^\\circ$",
    steps: ["$\\widehat{D} = 180^\\circ - 85^\\circ = 95^\\circ$."]
  },
  {
    id: "q-g9c5-3", cid: "g9-c5", d: 2, t: "mcq", diagramId: "circle-inscribed",
    prompt: "Cho đường tròn $(O)$ có góc ở tâm $\\widehat{AOB} = 110^\\circ$. Góc nội tiếp $\\widehat{ACB}$ chắn cung nhỏ $AB$ bằng:",
    options: ["$45^\\circ$", "$55^\\circ$", "$70^\\circ$", "$110^\\circ$"], correct: 1, num: 55, ansDisplay: "$55^\\circ$",
    steps: ["$\\widehat{ACB} = \\frac{1}{2}\\widehat{AOB} = 55^\\circ$."]
  },
  {
    id: "q-g9c5-4", cid: "g9-c5", d: 2, t: "short_answer",
    prompt: "Độ dài đường tròn bán kính $R = 5\\text{ cm}$ là $k\\pi$ (cm). Nhập giá trị của $k$.",
    ans: ["10"], num: 10, ansDisplay: "$10\\pi\\text{ cm}$ ($k = 10$)",
    steps: ["$C = 2\\pi R = 10\\pi\\text{ cm}$ nên $k = 10$."]
  },
  {
    id: "q-g9c5-5", cid: "g9-c5", d: 3, t: "essay",
    prompt: "Từ điểm $M$ ở ngoài đường tròn $(O; 6\\text{ cm})$ sao cho $OM = 10\\text{ cm}$, kẻ tiếp tuyến $MA$ ($A$ là tiếp điểm). Tính độ dài đoạn tiếp tuyến $MA$.",
    num: 8, ansDisplay: "$8\\text{ cm}$",
    steps: [
      "Vì $MA$ là tiếp tuyến nên $OA \\perp MA \\Rightarrow \\triangle OAM$ vuông tại $A$.",
      "Theo Pythagore: $MA = \\sqrt{OM^2 - OA^2} = \\sqrt{10^2 - 6^2} = \\sqrt{64} = 8\\text{ cm}$."
    ],
    rubric: makeRubric("Chỉ ra ΔOAM vuông tại A do tiếp tuyến vuông góc bán kính", ["vuông", "tiếp tuyến"], "Áp dụng Pythagore tính MA = √(100 - 36) = 8 cm", ["64", "8"], "8")
  },
  {
    id: "q-g9c5-6", cid: "g9-c5", d: 4, t: "handwriting",
    prompt: "Cho $\\triangle ABC$ nhọn có hai đường cao $BD, CE$ cắt nhau tại $H$. Vẽ hình và chứng minh tứ giác $ADHE$ nội tiếp đường tròn.",
    ansDisplay: "Tứ giác $ADHE$ nội tiếp (tổng hai góc đối $= 180^\\circ$)",
    steps: [
      "Vì $BD \\perp AC$ nên $\\widehat{ADH} = 90^\\circ$.",
      "Vì $CE \\perp AB$ nên $\\widehat{AEH} = 90^\\circ$.",
      "Xét tứ giác $ADHE$ có $\\widehat{ADH} + \\widehat{AEH} = 90^\\circ + 90^\\circ = 180^\\circ$, suy ra $ADHE$ nội tiếp đường tròn đường kính $AH$."
    ],
    rubric: makeRubric("Vẽ đúng hình và nêu góc ADH = 90°, góc AEH = 90°", ["90", "đường cao"], "Tổng hai góc đối = 180° ⇒ tứ giác ADHE nội tiếp", ["180", "nội tiếp"], "180")
  }
];

/** Câu bổ sung theo chương trong thư mục bank, đã giải lại từng câu trước khi đưa vào. */
const BANK_QUESTIONS: RawQ[] = Object.entries(import.meta.glob<RawQ[]>("./bank/*.json", { eager: true, import: "default" }))
  .sort(([a], [b]) => a.localeCompare(b))
  .flatMap(([, list]) => list);

function commonMistakesOf(raw: RawQ): CommonMistake[] | undefined {
  const optionNotes = OPTION_MISTAKES[raw.id] ?? BANK_OPTION_MISTAKES[raw.id];
  if (raw.options && optionNotes) {
    return optionNotes.flatMap((why, i) => (why ? [{ option: raw.options![i], why }] : []));
  }
  return (NUMBER_MISTAKES[raw.id] ?? BANK_NUMBER_MISTAKES[raw.id])?.map(([value, why]) => ({ value, option: String(value), why }));
}

export const CURATED_QUESTIONS: Question[] = [...RAW_QUESTIONS, ...BANK_QUESTIONS].map((raw) => {
  const ch = getChapterById(raw.cid);
  return {
    id: raw.id,
    grade: (ch?.grade || 6) as Grade,
    chapterId: raw.cid,
    chapterTitle: ch?.title || raw.cid,
    difficulty: raw.d,
    type: raw.t,
    prompt: raw.prompt,
    options: raw.options,
    correctOptionIndex: raw.correct,
    acceptedAnswers: raw.ans,
    expectedNumeric: raw.num,
    hint: raw.hint || CORE_HINTS[raw.id] || "Đọc kỹ giả thiết, viết ra công thức liên quan trong chương này trước khi thay số.",
    solutionSteps: raw.steps,
    finalAnswerDisplay: raw.ansDisplay,
    rubric: raw.rubric,
    diagramId: raw.diagramId,
    figure: raw.fig,
    maxPoints: raw.t === "essay" || raw.t === "handwriting" ? 2 : 1,
    isGenerated: false,
    commonMistakes: commonMistakesOf(raw)
  };
});

export function getQuestionsByFilter(params: {
  grade?: Grade;
  chapterId?: string;
  difficulty?: Difficulty;
  type?: QuestionType;
}): Question[] {
  return CURATED_QUESTIONS.filter((q) => {
    if (params.grade && q.grade !== params.grade) return false;
    if (params.chapterId && q.chapterId !== params.chapterId) return false;
    if (params.difficulty && q.difficulty !== params.difficulty) return false;
    if (params.type && q.type !== params.type) return false;
    return true;
  });
}

export function getQuestionById(id: string): Question | undefined {
  return CURATED_QUESTIONS.find((q) => q.id === id);
}
