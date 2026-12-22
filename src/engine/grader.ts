import { Question, QuestionAttempt } from "../types";

function normalizeMathString(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/\$/g, "")
    .replace(/\s+/g, "")
    .replace(/,/g, ".")
    .replace(/°/g, "")
    .replace(/cm²|cm2|m²|m2|cm|m|%|đồng|nghìnđồng|ngày/g, "");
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
  const candidate = eqParts[eqParts.length - 1];
  const val = Number(candidate);
  return Number.isFinite(val) ? val : null;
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
    const isCorrect = input.selectedOptionIndex === question.correctOptionIndex;
    return {
      ...base,
      score: isCorrect ? question.maxPoints : 0,
      isCorrect,
      feedback: isCorrect
        ? "Chính xác! Bạn đã chọn đúng đáp án."
        : `Chưa đúng. Đáp án chính xác là ${question.finalAnswerDisplay}.`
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
    const numUser = parseNumericValue(raw);
    let matched = false;

    if (question.expectedNumeric !== undefined && numUser !== null) {
      if (Math.abs(numUser - question.expectedNumeric) < 1e-4) {
        matched = true;
      }
    }
    if (!matched && question.acceptedAnswers) {
      for (const acc of question.acceptedAnswers) {
        const normAcc = normalizeMathString(acc);
        if (normUser === normAcc) {
          matched = true;
          break;
        }
        const numAcc = parseNumericValue(acc);
        if (numUser !== null && numAcc !== null && Math.abs(numUser - numAcc) < 1e-4) {
          matched = true;
          break;
        }
      }
    }
    return {
      ...base,
      score: matched ? question.maxPoints : 0,
      isCorrect: matched,
      feedback: matched
        ? "Xuất sắc! Đáp án của bạn hoàn toàn chính xác."
        : `Đáp án chưa khớp. Đáp số đúng là ${question.finalAnswerDisplay}.`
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
    const numUser = parseNumericValue(ansText);
    if (question.expectedNumeric !== undefined && numUser !== null && Math.abs(numUser - question.expectedNumeric) < 1e-4) {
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
