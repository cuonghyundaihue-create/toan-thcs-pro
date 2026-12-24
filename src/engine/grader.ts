import { Question, QuestionAttempt } from "../types";

function normalizeMathString(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\$/g, "")
    .replace(/\s+/g, "")
    .replace(/,/g, ".")
    .replace(/[−–]/g, "-")
    .replace(/°/g, "")
    .replace(/cm²|cm2|m²|m2|cm|m|%|nghìnđồng|đồng|ngày|giờ|tổ|điểm|độ/g, "");
}

export function parseNumericValue(raw: string): number | null {
  const cleaned = normalizeMathString(raw);
  if (!cleaned) return null;
  // Support simple fractions like -3/4 or 6/8
  const fracMatch = cleaned.match(/^([+-]?\d+(?:\.\d+)?)\/([+-]?\d+(?:\.\d+)?)$/);
  if (fracMatch) {
    const num = Number(fracMatch[1]);
    const den = Number(fracMatch[2]);
    if (den === 0 || Number.isNaN(num) || Number.isNaN(den)) return null;
    return num / den;
  }
  // Support x=... format
  const eqParts = cleaned.split("=");
  // Học sinh có thể gõ kèm đơn vị bằng chữ, ví dụ "300 viên"; không áp dụng cho ẩn x, y
  const candidate = eqParts[eqParts.length - 1].replace(/^([+-]?\d+(?:\.\d+)?)(?![xy]$)\p{L}+$/u, "$1");
  const val = Number(candidate);
  return Number.isFinite(val) ? val : null;
}

/**
 * Mọi cách hiểu hợp lý của số học sinh gõ. Ở Việt Nam "10.000" thường là mười nghìn,
 * nên ngoài nghĩa thập phân còn thử nghĩa dấu phân cách hàng nghìn.
 */
export function parseNumericCandidates(raw: string): number[] {
  const out: number[] = [];
  const direct = parseNumericValue(raw);
  if (direct !== null) out.push(direct);
  const last = normalizeMathString(raw).split("=").pop() || "";
  if (/^[+-]?[1-9]\d{0,2}(\.\d{3})+$/.test(last)) out.push(Number(last.replace(/\./g, "")));
  return out;
}

export interface GradeInput {
  selectedOptionIndex?: number;
  userAnswerText?: string;
  handwritingImages?: string[];
  checkedRubricIds?: string[];
}

export function gradeQuestion(question: Question, input: GradeInput): QuestionAttempt {
  const now = new Date().toISOString();
  const base: Omit<QuestionAttempt, "score" | "isCorrect" | "feedback"> = {
    questionId: question.id,
    grade: question.grade,
    chapterId: question.chapterId,
    chapterTitle: question.chapterTitle,
    difficulty: question.difficulty,
    type: question.type,
    prompt: question.prompt,
    userAnswerText: input.userAnswerText,
    selectedOptionIndex: input.selectedOptionIndex,
    handwritingImages: input.handwritingImages,
    checkedRubricIds: input.checkedRubricIds,
    maxScore: question.maxPoints,
    finalAnswerDisplay: question.finalAnswerDisplay,
    solutionSteps: question.solutionSteps,
    timestamp: now
  };

  if (question.type === "mcq") {
    const chosen = input.selectedOptionIndex !== undefined ? question.options?.[input.selectedOptionIndex] : undefined;
    const why = question.commonMistakes?.find((m) => m.option === chosen)?.why;
    const isCorrect = input.selectedOptionIndex === question.correctOptionIndex;
    return {
      ...base,
      score: isCorrect ? question.maxPoints : 0,
      isCorrect,
      // Lưu nội dung phương án vì thứ tự A, B, C, D có thể được đảo giữa các lần làm
      userAnswerText: chosen,
      mistakeNote: isCorrect ? undefined : why,
      feedback: isCorrect
        ? "Chính xác! Bạn đã chọn đúng đáp án."
        : `Chưa đúng. ${why ? `${why} ` : ""}Đáp án chính xác là ${question.finalAnswerDisplay}.`
    };
  }

  if (question.type === "short_answer") {
    const raw = (input.userAnswerText || "").trim();
    if (!raw) {
      return {
        ...base,
        score: 0,
        isCorrect: false,
        feedback: "Bạn chưa nhập đáp án."
      };
    }
    const normUser = normalizeMathString(raw);
    const numsUser = parseNumericCandidates(raw);
    const expected = question.expectedNumeric;
    let matched = expected !== undefined && numsUser.some((n) => Math.abs(n - expected) < 1e-4);
    if (!matched && question.acceptedAnswers) {
      for (const acc of question.acceptedAnswers) {
        const normAcc = normalizeMathString(acc);
        if (normUser === normAcc) {
          matched = true;
          break;
        }
        const numAcc = parseNumericValue(acc);
        if (numAcc !== null && numsUser.some((n) => Math.abs(n - numAcc) < 1e-4)) {
          matched = true;
          break;
        }
      }
    }
    const why = question.commonMistakes?.find((m) => m.value !== undefined && numsUser.some((n) => Math.abs(n - m.value!) < 1e-4))?.why;
    return {
      ...base,
      score: matched ? question.maxPoints : 0,
      isCorrect: matched,
      mistakeNote: matched ? undefined : why,
      feedback: matched
        ? "Xuất sắc! Đáp án của bạn hoàn toàn chính xác."
        : `Đáp án chưa khớp. ${why ? `${why} ` : ""}Đáp số đúng là ${question.finalAnswerDisplay}.`
    };
  }

  // ---------- Tự luận và viết tay ----------
  const rubric = question.rubric || [];
  const hasImages = Boolean(input.handwritingImages && input.handwritingImages.length > 0);
  const text = (input.userAnswerText || "").trim();
  if (!text && !hasImages) {
    return {
      ...base,
      score: 0,
      isCorrect: false,
      feedback:
        question.type === "essay" ? "Bạn chưa trình bày bài tự luận." : "Bạn chưa vẽ, chưa tải ảnh bài viết tay và chưa ghi đáp số."
    };
  }

  const status = conclusionStatus(question, input);
  const conclusionId = rubric[rubric.length - 1]?.id;
  const chosenIds = input.checkedRubricIds ?? (question.type === "essay" ? suggestRubric(question, text) : []);
  // Ý đáp số do máy quyết định mỗi khi đọc được đáp số của học sinh
  const counted = rubric.filter((r) =>
    r.id === conclusionId && status !== "unknown" ? status === "right" : chosenIds.includes(r.id)
  );
  const score = Number(Math.min(question.maxPoints, counted.reduce((s, r) => s + r.points, 0)).toFixed(2));
  const isCorrect = question.maxPoints > 0 && score / question.maxPoints >= 0.7;
  return {
    ...base,
    checkedRubricIds: counted.map((r) => r.id),
    score,
    isCorrect,
    feedback:
      `Đạt ${score}/${question.maxPoints} điểm. ` +
      (counted.length > 0 ? `Đã tính: ${counted.map((r) => r.label).join("; ")}. ` : "") +
      (isCorrect && counted.length === rubric.length
        ? "Bài làm đủ ý."
        : "Hãy đối chiếu với lời giải rồi tích thêm những ý bạn đã làm đúng.")
  };
}

/** Các số xuất hiện trong một đoạn bài làm; bỏ số mũ của đơn vị như cm^2. */
function numbersIn(text: string): number[] {
  const clean = text
    .replace(/[−–]/g, "-")
    .replace(/(cm|dm|km|m)\s*(\^?\s*[23]|[²³])/gi, "$1")
    .replace(/(?<=[\d)a-z])\s*-\s*(?=\d)/gi, " - ");
  return (clean.match(/(?<![\d)a-z]\s?)-\s?\d+(?:[.,]\d+)*(?:\/\d+)?|\d+(?:[.,]\d+)*(?:\/\d+)?/gi) || []).flatMap((t) =>
    parseNumericCandidates(t.replace(/\s/g, ""))
  );
}

/** Các giá trị được kết luận trong một dòng: mỗi vế "hoặc", "và", "khi"... lấy số sau dấu bằng cuối cùng. */
function concludedNumbers(line: string): number[][] {
  return line
    .split(/\s(?:hoặc|và|khi|tại|thì|với)\s|;|,\s|\((?=\s*(?:và|khi)\s)/i)
    .map((clause) => clause.split(/=|⇒|→|:|\s(?:là|vậy|được)\s/i).map(numbersIn).filter((n) => n.length > 0))
    .filter((parts) => parts.length > 0)
    .map((parts) => parts[parts.length - 1]);
}

const plain = (text: string) =>
  text
    .replace(/\$/g, "")
    .replace(/\\,|\{,\}/g, (m) => (m === "{,}" ? "," : ""))
    .replace(/\\d?frac\{([^{}]+)\}\{([^{}]+)\}/g, "$1/$2");

/**
 * Đáp số học sinh kết luận đúng hay sai, xét ở dòng cuối cùng có số.
 * "unknown" khi máy không đủ căn cứ: câu không có đáp số bằng số, bài viết tay chưa ghi đáp số,
 * hoặc đáp án gồm nhiều giá trị mà học sinh mới ghi một phần. Khi đó học sinh tự đối chiếu.
 */
export function conclusionStatus(question: Question, input: Pick<GradeInput, "userAnswerText">): "right" | "wrong" | "unknown" {
  const expected = question.expectedNumeric;
  if (expected === undefined) return "unknown";
  const same = (n: number, target: number) => Math.abs(n - target) < 1e-4;
  const lines = plain(input.userAnswerText || "").split(/\n/).filter((l) => numbersIn(l).length > 0);
  if (lines.length === 0) return question.type === "essay" ? "wrong" : "unknown";
  const found = concludedNumbers(lines[lines.length - 1]).flat();
  if (!found.some((n) => same(n, expected))) return "wrong";
  const needed = concludedNumbers(plain(question.finalAnswerDisplay));
  return needed.every((group) => group.some((target) => found.some((n) => same(n, target)))) ? "right" : "unknown";
}

const GENERIC_KEYWORD = /^(=|áp dụng|ta có|gọi|theo|vì|nên|suy ra)$/i;

/** Các ý máy tự nhận ra trong bài tự luận gõ phím. Chỉ là gợi ý ban đầu, học sinh đối chiếu lại sau. */
export function suggestRubric(question: Question, text: string): string[] {
  const rubric = question.rubric || [];
  const lower = text.toLowerCase();
  const numbers = numbersIn(plain(text));
  const relations = (text.match(/=|⇒|<|>|≤|≥/g) || []).length;
  const status = conclusionStatus(question, { userAnswerText: text });
  const right = status === "right";
  return rubric
    .filter((r, i) => {
      if (i === rubric.length - 1 && question.expectedNumeric !== undefined) return right;
      return (r.keywords || []).some((kw) => {
        const k = kw.toLowerCase().trim();
        // Từ chung chung chỉ tính khi bài có ít nhất hai bước biến đổi và ra đúng đáp số
        if (k.length === 0 || GENERIC_KEYWORD.test(k)) return right && relations >= 2;
        if (/^-?\d+(?:[.,]\d+)?$/.test(k)) return relations >= 1 && numbers.includes(Number(k.replace(",", ".")));
        return lower.includes(k);
      });
    })
    .map((r) => r.id);
}
