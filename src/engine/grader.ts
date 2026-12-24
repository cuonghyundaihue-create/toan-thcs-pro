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
    const why = question.commonMistakes?.find((m) => numsUser.some((n) => Math.abs(n - m.value) < 1e-4))?.why;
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

  if (question.type === "essay") {
    const text = (input.userAnswerText || "").trim();
    if (!text) {
      return {
        ...base,
        score: 0,
        isCorrect: false,
        feedback: "Bạn chưa trình bày bài tự luận."
      };
    }
    const lower = text.toLowerCase();
    let score = 0;
    const matchedLabels: string[] = [];
    const rubric = question.rubric || [];

    if (rubric.length > 0) {
      for (const r of rubric) {
        const hit = (r.keywords || []).some((kw) => lower.includes(kw.toLowerCase()));
        if (hit) {
          score += r.points;
          matchedLabels.push(r.label);
        }
      }
    }

    // Bonus check for exact final numeric answer inside essay text
    if (question.expectedNumeric !== undefined) {
      const targetStr = String(question.expectedNumeric);
      if (lower.includes(targetStr) && score < question.maxPoints * 0.5) {
        score = Math.min(question.maxPoints, score + question.maxPoints * 0.5);
      }
    }

    // Give partial credit for structured multi-step reasoning if non-trivial
    if (score === 0 && text.length >= 25 && (text.includes("=") || text.includes("⇒") || text.includes("=>"))) {
      score = Number((question.maxPoints * 0.25).toFixed(2));
    }

    score = Number(Math.min(question.maxPoints, score).toFixed(2));
    const ratio = question.maxPoints > 0 ? score / question.maxPoints : 0;
    const isCorrect = ratio >= 0.7;

    return {
      ...base,
      score,
      isCorrect,
      feedback:
        matchedLabels.length > 0
          ? `Đạt ${score}/${question.maxPoints} điểm. Đã đáp ứng: ${matchedLabels.join("; ")}. Hãy đối chiếu thêm với lời giải mẫu từng bước.`
          : `Đạt ${score}/${question.maxPoints} điểm. Hãy so sánh các bước biến đổi với lời giải chuẩn bên dưới.`
    };
  }

  // handwriting
  const hasImages = Boolean(input.handwritingImages && input.handwritingImages.length > 0);
  const checkedIds = input.checkedRubricIds || [];
  const rubric = question.rubric || [];
  let score = 0;

  if (checkedIds.length > 0 && rubric.length > 0) {
    for (const r of rubric) {
      if (checkedIds.includes(r.id)) score += r.points;
    }
  } else if (hasImages) {
    // If student submitted handwriting without self-checking rubric yet, check optional final answer text
    const ansText = (input.userAnswerText || "").trim();
    const expected = question.expectedNumeric;
    if (expected !== undefined && parseNumericCandidates(ansText).some((n) => Math.abs(n - expected) < 1e-4)) {
      score = question.maxPoints;
    } else {
      // Base credit for submitting written work, user can refine with rubric
      score = Number((question.maxPoints * 0.5).toFixed(2));
    }
  }

  score = Number(Math.min(question.maxPoints, score).toFixed(2));
  const isCorrect = question.maxPoints > 0 && score / question.maxPoints >= 0.7;

  return {
    ...base,
    score,
    isCorrect,
    feedback: hasImages
      ? `Đã lưu ${input.handwritingImages?.length} trang bài viết tay (${score}/${question.maxPoints} điểm). Bạn có thể đối chiếu lời giải mẫu và tích lại tiêu chí rubric bất cứ lúc nào.`
      : "Bạn chưa vẽ hoặc tải ảnh bài viết tay."
  };
}
