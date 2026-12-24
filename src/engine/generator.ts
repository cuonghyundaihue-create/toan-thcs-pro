import { Difficulty, Grade, Question, QuestionType, RubricCriterion } from "../types";
import { CURRICULUM_CHAPTERS, getChapterById } from "../data/curriculum";

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function lcm(a: number, b: number): number {
  return Math.abs(a * b) / gcd(a, b);
}

function makeMcqOptions(correct: number, unit = "", formatter?: (v: number) => string): { options: string[]; correctIndex: number } {
  const fmt = formatter || ((v: number) => (unit ? `$${v}${unit}$` : `$${v}$`));
  const set = new Set<number>([correct]);
  const deltas = [-6, -4, -3, -2, -1, 1, 2, 3, 4, 5, 6, 10, -10];
  let guard = 0;
  while (set.size < 4 && guard < 40) {
    guard++;
    const d = deltas[randInt(0, deltas.length - 1)];
    const candidate = correct + d;
    // Độ dài, diện tích, góc, phần trăm không thể âm hay bằng 0; phần trăm không quá 100
    if (unit && candidate <= 0) continue;
    if (unit === "\\%" && candidate > 100) continue;
    if (!set.has(candidate)) set.add(candidate);
  }
  for (let k = 1; set.size < 4; k++) set.add(unit === "\\%" && correct > 50 ? correct - k : correct + k);
  const arr = Array.from(set).sort(() => Math.random() - 0.5);
  return {
    options: arr.map(fmt),
    correctIndex: arr.indexOf(correct)
  };
}

function buildRubric(finalAns: string, keyStep: string, maxPoints: number): RubricCriterion[] {
  const p1 = Number((maxPoints * 0.3).toFixed(2));
  const p2 = Number((maxPoints * 0.4).toFixed(2));
  const p3 = Number((maxPoints - p1 - p2).toFixed(2));
  return [
    { id: "r1", label: "Nêu đúng công thức / phương pháp giải", points: p1, keywords: ["=", "áp dụng", "ta có", "gọi", "theo"] },
    { id: "r2", label: `Biến đổi chính xác bước trung gian (${keyStep})`, points: p2, keywords: [keyStep.toLowerCase()] },
    { id: "r3", label: `Kết luận đúng đáp số cuối cùng (${finalAns})`, points: p3, keywords: [finalAns.toLowerCase()] }
  ];
}

export function generateQuestion(
  grade: Grade,
  chapterId?: string,
  difficulty: Difficulty = 2,
  type: QuestionType = "mcq"
): Question {
  const gradeChapters = CURRICULUM_CHAPTERS.filter((c) => c.grade === grade);
  const chapter = (chapterId && getChapterById(chapterId)) || gradeChapters[randInt(0, gradeChapters.length - 1)];
  const cid = chapter.id;
  const uid = `gen-${cid}-${Date.now()}-${randInt(1000, 9999)}`;
  const maxPoints = type === "essay" || type === "handwriting" ? 2 : 1;

  // Helpers to finalize a numeric-answer question into any of the 4 formats
  const finalize = (
    prompt: string,
    ansNum: number,
    ansDisplay: string,
    steps: string[],
    keyStep: string,
    unit = "",
    hint?: string,
    diagramId?: string
  ): Question => {
    const base: Question = {
      id: uid,
      grade: chapter.grade,
      chapterId: chapter.id,
      chapterTitle: chapter.title,
      difficulty,
      type,
      prompt,
      acceptedAnswers: [String(ansNum), ansDisplay.replace(/\$/g, "").trim()],
      expectedNumeric: ansNum,
      hint: hint || "Áp dụng công thức trọng tâm trong phần lý thuyết của chương này và kiểm tra lại dấu phép tính.",
      solutionSteps: steps,
      finalAnswerDisplay: ansDisplay,
      maxPoints,
      diagramId,
      isGenerated: true
    };
    if (type === "mcq") {
      const { options, correctIndex } = makeMcqOptions(ansNum, unit);
      base.options = options;
      base.correctOptionIndex = correctIndex;
    } else if (type === "essay" || type === "handwriting") {
      base.rubric = buildRubric(String(ansNum), keyStep, maxPoints);
    }
    return base;
  };

  // ==================== GRADE 6 ====================
  if (cid === "g6-c1") {
    if (difficulty === 1) {
      const a = randInt(2, 5);
      const b = randInt(2, 3);
      const c = randInt(3, 9);
      const ans = Math.pow(a, b) + c * 2;
      return finalize(
        `Tính giá trị của biểu thức $A = ${a}^${b} + ${c} \\cdot 2$.`,
        ans,
        `$${ans}$`,
        [`Tính lũy thừa: $${a}^${b} = ${Math.pow(a, b)}$.`, `Tính phép nhân: $${c} \\cdot 2 = ${c * 2}$.`, `Cộng hai kết quả: $${Math.pow(a, b)} + ${c * 2} = ${ans}$.`],
        String(Math.pow(a, b))
      );
    }
    if (difficulty === 2) {
      const k = randInt(3, 8);
      const a = k * randInt(2, 5);
      const b = k * randInt(3, 7);
      const ans = gcd(a, b);
      return finalize(
        `Tìm ước chung lớn nhất $\\text{ƯCLN}(${a}, ${b})$.`,
        ans,
        `$${ans}$`,
        [`Phân tích $${a}$ và $${b}$ ra thừa số nguyên tố.`, `Chọn các thừa số nguyên tố chung với số mũ nhỏ nhất.`, `Ta được $\\text{ƯCLN}(${a}, ${b}) = ${ans}$.`],
        String(ans)
      );
    }
    if (difficulty === 3) {
      const k = randInt(2, 6);
      const a = k * randInt(2, 5);
      const b = k * randInt(3, 7);
      const ans = lcm(a, b);
      return finalize(
        `Tìm bội chung nhỏ nhất $\\text{BCNN}(${a}, ${b})$.`,
        ans,
        `$${ans}$`,
        [`Tìm $\\text{ƯCLN}(${a}, ${b}) = ${gcd(a, b)}$.`, `Áp dụng $\\text{BCNN}(a,b) = \\frac{a \\cdot b}{\\text{ƯCLN}(a,b)} = \\frac{${a * b}}{${gcd(a, b)}} = ${ans}$.`],
        String(gcd(a, b))
      );
    }
    // difficulty 4
    const x = randInt(3, 9);
    const rhs = Math.pow(2, x - 1) * 2;
    return finalize(
      `Tìm số tự nhiên $x$ biết $2^x + 2^x = ${rhs * 2}$.`,
      x,
      `$x = ${x}$`,
      [`Biến đổi vế trái: $2^x + 2^x = 2 \\cdot 2^x = 2^{x+1}$.`, `Vì $${rhs * 2} = 2^${x + 1}$ nên $x + 1 = ${x + 1}$.`, `Suy ra $x = ${x}$.`],
      String(x + 1)
    );
  }

  if (cid === "g6-c2") {
    const a = randInt(10, 45);
    const b = randInt(12, 55);
    if (difficulty <= 2) {
      const ans = -a + b - randInt(5, 20);
      const c = -a + b - ans;
      return finalize(
        `Tính giá trị biểu thức $S = (-${a}) + ${b} - ${c}$.`,
        ans,
        `$${ans}$`,
        [`Thực hiện từ trái sang phải: $(-${a}) + ${b} = ${-a + b}$.`, `Tiếp tục trừ $${c}$: $${-a + b} - ${c} = ${ans}$.`],
        String(-a + b)
      );
    }
    const x = randInt(-12, -2);
    const k = randInt(2, 5);
    const d = randInt(5, 20);
    const rhs = k * x - d;
    return finalize(
      `Tìm số nguyên $x$ biết $${k}x - ${d} = ${rhs}$.`,
      x,
      `$x = ${x}$`,
      [`Chuyển vế: $${k}x = ${rhs} + ${d} = ${k * x}$.`, `Chia hai vế cho $${k}$: $x = ${x}$.`],
      String(k * x)
    );
  }

  if (cid === "g6-c3") {
    if (difficulty <= 2) {
      const total = randInt(4, 15) * 20;
      const pct = [10, 15, 20, 25, 30][randInt(0, 4)];
      const ans = (total * (100 - pct)) / 100;
      return finalize(
        `Một bộ sách giá $${total}$ nghìn đồng được giảm $${pct}\\%$. Hỏi giá bán sau khi giảm là bao nhiêu nghìn đồng?`,
        ans,
        `$${ans}$ nghìn đồng`,
        [`Số tiền được giảm: $${total} \\cdot ${pct}\\% = ${(total * pct) / 100}$ nghìn đồng.`, `Giá sau khi giảm: $${total} - ${(total * pct) / 100} = ${ans}$ nghìn đồng.`],
        String((total * pct) / 100)
      );
    }
    const d = randInt(3, 8);
    const n1 = randInt(1, d - 1);
    const n2 = d - n1;
    const k = randInt(2, 9);
    const ans = k;
    return finalize(
      `Tính nhanh giá trị biểu thức $P = ${k} \\cdot \\frac{${n1}}{${d}} + ${k} \\cdot \\frac{${n2}}{${d}}$.`,
      ans,
      `$${ans}$`,
      [`Đặt nhân tử chung $${k}$: $P = ${k} \\cdot \\left(\\frac{${n1}}{${d}} + \\frac{${n2}}{${d}}\\right)$.`, `Trong ngoặc bằng $\\frac{${d}}{${d}} = 1$, suy ra $P = ${k}$.`],
      "1"
    );
  }

  if (cid === "g6-c4") {
    const a = randInt(6, 16);
    const b = a + randInt(4, 12);
    const h = randInt(2, 6) * 2;
    const ans = ((a + b) * h) / 2;
    return finalize(
      `Một mảnh đất hình thang có hai đáy lần lượt là $${a}\\text{ m}$ và $${b}\\text{ m}$, chiều cao $${h}\\text{ m}$. Tính diện tích mảnh đất ($\\text{m}^2$).`,
      ans,
      `$${ans}\\text{ m}^2$`,
      [`Áp dụng công thức diện tích hình thang $S = \\frac{(a + b) \\cdot h}{2}$.`, `Thay số: $S = \\frac{(${a} + ${b}) \\cdot ${h}}{2} = ${ans}\\text{ m}^2$.`],
      String(a + b),
      "\\text{ m}^2",
      undefined,
      "geometry-basic"
    );
  }

  if (cid === "g6-c5") {
    const n = [20, 25, 40, 50, 100][randInt(0, 4)];
    const k = randInt(4, n - 4);
    const pct = Math.round((k / n) * 100);
    return finalize(
      `Tung một đồng xu $${n}$ lần thấy có $${k}$ lần xuất hiện mặt Ngửa. Tính xác suất thực nghiệm xuất hiện mặt Ngửa theo phần trăm ($\\%$, làm tròn đến hàng đơn vị).`,
      pct,
      `$${pct}\\%$`,
      [`Xác suất thực nghiệm là $P = \\frac{${k}}{${n}}$.`, `Đổi sang phần trăm: $\\frac{${k}}{${n}} \\cdot 100\\% \\approx ${pct}\\%$.`],
      String(k),
      "\\%"
    );
  }

  // ==================== GRADE 7 ====================
  if (cid === "g7-c1") {
    const a = randInt(3, 12);
    const b = randInt(2, 9);
    const ans = a + 2 * b;
    return finalize(
      `Tính giá trị biểu thức $M = \\sqrt{${a * a}} + 2\\sqrt{${b * b}}$.`,
      ans,
      `$${ans}$`,
      [`Ta có $\\sqrt{${a * a}} = ${a}$ và $\\sqrt{${b * b}} = ${b}$.`, `Suy ra $M = ${a} + 2 \\cdot ${b} = ${ans}$.`],
      String(a)
    );
  }

  if (cid === "g7-c2") {
    const a = randInt(2, 6);
    const b = randInt(3, 7);
    const k = randInt(3, 9);
    const sum = (a + b) * k;
    const ans = a * k;
    return finalize(
      `Cho $\\frac{x}{${a}} = \\frac{y}{${b}}$ và $x + y = ${sum}$. Tìm giá trị của $x$.`,
      ans,
      `$x = ${ans}$`,
      [`Áp dụng tính chất dãy tỉ số bằng nhau: $\\frac{x}{${a}} = \\frac{y}{${b}} = \\frac{x+y}{${a}+${b}} = \\frac{${sum}}{${a + b}} = ${k}$.`, `Suy ra $x = ${a} \\cdot ${k} = ${ans}$.`],
      String(k)
    );
  }

  if (cid === "g7-c3") {
    const a = randInt(2, 7);
    const r = randInt(-6, 8) || 3;
    const b = -a * r;
    const sign = b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`;
    return finalize(
      `Tìm nghiệm của đa thức $P(x) = ${a}x ${sign}$.`,
      r,
      `$x = ${r}$`,
      [`Cho $P(x) = 0 \\Rightarrow ${a}x ${sign} = 0$.`, `Chuyển vế và chia cho $${a}$: $x = ${r}$.`],
      String(r)
    );
  }

  if (cid === "g7-c4") {
    const alpha = randInt(35, 145);
    const ans = 180 - alpha;
    return finalize(
      `Hai đường thẳng song song $a // b$ bị đường thẳng $c$ cắt tại $A$ và $B$. Biết một góc tạo thành tại $A$ bằng $${alpha}^\\circ$. Tính số đo góc trong cùng phía với nó tại $B$.`,
      ans,
      `$${ans}^\\circ$`,
      [`Vì $a // b$ nên hai góc trong cùng phía bù nhau (tổng bằng $180^\\circ$).`, `Góc cần tìm bằng $180^\\circ - ${alpha}^\\circ = ${ans}^\\circ$.`],
      "180",
      "^\\circ",
      undefined,
      "parallel-lines"
    );
  }

  if (cid === "g7-c5") {
    const top = randInt(20, 100);
    const evenTop = top % 2 === 0 ? top : top + 1;
    const ans = (180 - evenTop) / 2;
    return finalize(
      `Cho tam giác $ABC$ cân tại $A$ có $\\widehat{A} = ${evenTop}^\\circ$. Tính số đo góc $\\widehat{B}$.`,
      ans,
      `$${ans}^\\circ$`,
      [`Vì $\\triangle ABC$ cân tại $A$ nên $\\widehat{B} = \\widehat{C}$.`, `Suy ra $\\widehat{B} = \\frac{180^\\circ - ${evenTop}^\\circ}{2} = ${ans}^\\circ$.`],
      String(180 - evenTop),
      "^\\circ",
      undefined,
      "triangle-basic"
    );
  }

  // ==================== GRADE 8 ====================
  if (cid === "g8-c1") {
    const n = [20, 30, 40, 50, 100][randInt(0, 4)];
    const d = randInt(1, 3);
    const a = n + d;
    const b = n - d;
    const ans = a * a - b * b;
    return finalize(
      `Dùng hằng đẳng thức hiệu hai bình phương để tính nhanh giá trị $H = ${a}^2 - ${b}^2$.`,
      ans,
      `$${ans}$`,
      [`Áp dụng $A^2 - B^2 = (A - B)(A + B)$.`, `Ta có $H = (${a} - ${b})(${a} + ${b}) = ${a - b} \\cdot ${a + b} = ${ans}$.`],
      String(a + b)
    );
  }

  if (cid === "g8-c2") {
    const a = randInt(2, 9);
    const x = a + randInt(2, 8);
    const ans = x - a;
    return finalize(
      `Tính giá trị của phân thức $Q = \\frac{x^2 - ${a * a}}{x + ${a}}$ tại $x = ${x}$.`,
      ans,
      `$${ans}$`,
      [`Rút gọn phân thức với $x \\neq -${a}$: $Q = \\frac{(x - ${a})(x + ${a})}{x + ${a}} = x - ${a}$.`, `Thay $x = ${x}$ ta được $Q = ${x} - ${a} = ${ans}$.`],
      `x - ${a}`
    );
  }

  if (cid === "g8-c3") {
    const a = randInt(2, 6);
    const r = randInt(-5, 9) || 4;
    const c = randInt(1, 10);
    const b = c - a * r;
    const sign = b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`;
    return finalize(
      `Giải phương trình bậc nhất một ẩn $${a}x ${sign} = ${c}$.`,
      r,
      `$x = ${r}$`,
      [`Chuyển hạng tử tự do sang vế phải: $${a}x = ${c - b}$.`, `Chia cả hai vế cho $${a}$: $x = ${r}$.`],
      String(c - b),
      "",
      undefined,
      "linear-graph"
    );
  }

  if (cid === "g8-c4") {
    const am = randInt(2, 6);
    const k = randInt(2, 4);
    const mb = am * k;
    const an = randInt(3, 8);
    const nc = an * k;
    return finalize(
      `Cho $\\triangle ABC$ có $MN // BC$ ($M \\in AB, N \\in AC$). Biết $AM = ${am}\\text{ cm}$, $MB = ${mb}\\text{ cm}$, $AN = ${an}\\text{ cm}$. Tính độ dài $NC$ ($\\text{cm}$).`,
      nc,
      `$${nc}\\text{ cm}$`,
      [`Theo định lý Thalès: $\\frac{AM}{MB} = \\frac{AN}{NC}$.`, `Thay số: $\\frac{${am}}{${mb}} = \\frac{${an}}{NC} \\Rightarrow NC = ${nc}\\text{ cm}$.`],
      String(k),
      "\\text{ cm}",
      undefined,
      "thales"
    );
  }

  if (cid === "g8-c5") {
    const triples = [
      [3, 4, 5],
      [6, 8, 10],
      [5, 12, 13],
      [9, 12, 15],
      [8, 15, 17]
    ];
    const [a, b, c] = triples[randInt(0, triples.length - 1)];
    return finalize(
      `Cho tam giác $ABC$ vuông tại $A$ có hai cạnh góc vuông $AB = ${a}\\text{ cm}$ và $AC = ${b}\\text{ cm}$. Tính độ dài cạnh huyền $BC$ ($\\text{cm}$).`,
      c,
      `$${c}\\text{ cm}$`,
      [`Áp dụng định lý Pythagore: $BC^2 = AB^2 + AC^2 = ${a}^2 + ${b}^2 = ${c * c}$.`, `Suy ra $BC = \\sqrt{${c * c}} = ${c}\\text{ cm}$.`],
      String(c * c),
      "\\text{ cm}",
      undefined,
      "right-triangle"
    );
  }

  // ==================== GRADE 9 ====================
  if (cid === "g9-c1") {
    const x = randInt(1, 9);
    const y = randInt(1, 8);
    const s = x + y;
    const d = 2 * x - y;
    return finalize(
      `Giải hệ phương trình $\\begin{cases} x + y = ${s} \\\\ 2x - y = ${d} \\end{cases}$. Tìm giá trị của $x$.`,
      x,
      `$x = ${x}$ (và $y = ${y}$)`,
      [`Cộng vế với vế hai phương trình: $3x = ${s + d}$.`, `Suy ra $x = ${x}$ và thay lại được $y = ${y}$.`],
      String(s + d)
    );
  }

  if (cid === "g9-c2") {
    const a = randInt(2, 6);
    const b = randInt(2, 6);
    const ans = a + b;
    return finalize(
      `Tính giá trị biểu thức $K = \\frac{\\sqrt{${a * a * 2}} + \\sqrt{${b * b * 2}}}{\\sqrt{2}}$.`,
      ans,
      `$${ans}$`,
      [`Đưa thừa số ra ngoài dấu căn: $\\sqrt{${a * a * 2}} = ${a}\\sqrt{2}$ và $\\sqrt{${b * b * 2}} = ${b}\\sqrt{2}$.`, `Thu gọn tử: $(${a} + ${b})\\sqrt{2} = ${ans}\\sqrt{2}$. Chia cho $\\sqrt{2}$ được $${ans}$.`],
      String(ans)
    );
  }

  if (cid === "g9-c3") {
    const x1 = randInt(1, 6);
    const x2 = randInt(x1 + 1, 9);
    const sum = x1 + x2;
    const prod = x1 * x2;
    if (difficulty <= 2) {
      return finalize(
        `Cho phương trình bậc hai $x^2 - ${sum}x + ${prod} = 0$. Tính tổng hai nghiệm $x_1 + x_2$ theo định lý Vi-ét.`,
        sum,
        `$${sum}$`,
        [`Kiểm tra $\\Delta = ${sum}^2 - 4 \\cdot ${prod} = ${sum * sum - 4 * prod} > 0$.`, `Theo định lý Vi-ét: $x_1 + x_2 = -\\frac{b}{a} = ${sum}$.`],
        String(sum),
        "",
        undefined,
        "parabola"
      );
    }
    const ans = sum * sum - 2 * prod;
    return finalize(
      `Gọi $x_1, x_2$ là hai nghiệm của phương trình $x^2 - ${sum}x + ${prod} = 0$. Không giải phương trình, tính giá trị biểu thức $A = x_1^2 + x_2^2$.`,
      ans,
      `$${ans}$`,
      [`Theo định lý Vi-ét: $S = x_1 + x_2 = ${sum}$ và $P = x_1 x_2 = ${prod}$.`, `Ta có $A = S^2 - 2P = ${sum}^2 - 2 \\cdot ${prod} = ${ans}$.`],
      String(sum * sum),
      "",
      undefined,
      "parabola"
    );
  }

  if (cid === "g9-c4") {
    const d = randInt(8, 25);
    return finalize(
      `Tia nắng mặt trời tạo với mặt đất góc $45^\\circ$, bóng của một tòa tháp nhỏ trên mặt đất dài $${d}\\text{ m}$. Tính chiều cao tòa tháp ($\\text{m}$).`,
      d,
      `$${d}\\text{ m}$`,
      [`Gọi chiều cao là $h$. Trong tam giác vuông ta có $\\tan 45^\\circ = \\frac{h}{${d}}$.`, `Vì $\\tan 45^\\circ = 1$ nên $h = ${d}\\text{ m}$.`],
      "tan 45",
      "\\text{ m}",
      undefined,
      "right-triangle"
    );
  }

  // g9-c5
  const central = randInt(25, 85) * 2;
  const inscribed = central / 2;
  return finalize(
    `Cho đường tròn $(O)$ có góc ở tâm $\\widehat{AOB} = ${central}^\\circ$. Điểm $C$ nằm trên cung lớn $AB$. Tính số đo góc nội tiếp $\\widehat{ACB}$.`,
    inscribed,
    `$${inscribed}^\\circ$`,
    [`Góc nội tiếp $\\widehat{ACB}$ và góc ở tâm $\\widehat{AOB}$ cùng chắn cung nhỏ $AB$.`, `Suy ra $\\widehat{ACB} = \\frac{1}{2} \\widehat{AOB} = ${inscribed}^\\circ$.`],
    String(central),
    "^\\circ",
    undefined,
    "circle-inscribed"
  );
}

export function generateBatch(
  grade: Grade,
  count: number,
  options?: { chapterId?: string; difficulty?: Difficulty; type?: QuestionType }
): Question[] {
  const result: Question[] = [];
  const diffs: Difficulty[] = options?.difficulty ? [options.difficulty] : [1, 2, 3, 4];
  const types: QuestionType[] = options?.type ? [options.type] : ["mcq", "short_answer", "mcq", "essay"];
  for (let i = 0; i < count; i++) {
    const d = diffs[i % diffs.length];
    const t = types[i % types.length];
    result.push(generateQuestion(grade, options?.chapterId, d, t));
  }
  return result;
}
