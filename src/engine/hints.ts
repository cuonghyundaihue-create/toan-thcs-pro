import { Chapter, Difficulty, HintTier, ProgressiveHint, Question, QuestionAttempt, SubmissionRecord } from "../types";

/**
 * Che phần đáp số ở cuối một câu lời giải đơn lẻ để gợi ý Tầng 2 không làm lộ kết quả cuối cùng.
 */
function maskFinalResult(step: string): string {
  const arrowIdx = Math.max(step.lastIndexOf("\\Rightarrow"), step.lastIndexOf("⇒"));
  if (arrowIdx > 8) {
    return `${step.slice(0, arrowIdx).trim()} ... (hãy tự hoàn thành bước rút ra đáp số cuối cùng).`;
  }
  const eqIdx = step.lastIndexOf("=");
  if (eqIdx > 6 && eqIdx < step.length - 1) {
    return `${step.slice(0, eqIdx + 1).trim()} ? (tính tiếp giá trị ở vế phải).`;
  }
  return "Xác định đúng phép biến đổi cốt lõi từ giả thiết đề bài và thực hiện tính toán cẩn thận từng bước.";
}

/** Các số trong một đoạn chữ, bỏ dấu (đọc cả kiểu 2,5). */
function numbersIn(text: string): number[] {
  return (text.replace(/(\d),(\d)/g, "$1.$2").match(/\d+(\.\d+)?/g) ?? []).map(Number);
}

/**
 * Đoạn chữ có lộ đáp số của câu không: chứa đáp số dạng số (mà đề chưa có sẵn số đó),
 * hoặc chứa nguyên văn phương án đúng / đáp án hiển thị.
 */
export function revealsAnswer(text: string, question: Question): boolean {
  const v = question.expectedNumeric;
  if (v !== undefined && Number.isFinite(v)) {
    const same = (n: number) => Math.abs(n - Math.abs(v)) < 1e-9;
    if (!numbersIn(question.prompt).some(same) && numbersIn(text).some(same)) return true;
  }
  const answer =
    question.type === "mcq" && question.options && question.correctOptionIndex !== undefined
      ? question.options[question.correctOptionIndex]
      : question.finalAnswerDisplay;
  const core = (answer ?? "").replace(/\$/g, "").trim();
  return core.length >= 3 && text.replace(/\$/g, "").includes(core);
}

/**
 * Tạo hệ thống Gợi ý từng bước tương tác 3 tầng (Progressive Hints):
 * - Tầng 1: Định hướng & công thức cốt lõi (giữ 90% XP)
 * - Tầng 2: Bước biến đổi đầu tiên (giữ 70% XP)
 * - Tầng 3: Dàn ý các bước giải trước đáp số (giữ 40% XP)
 */
export function buildProgressiveHints(question: Question, chapter?: Chapter): ProgressiveHint[] {
  // Tier 1: Core formula / approach
  // Bỏ công thức nào chứa sẵn đáp số của câu, để Tầng 1 không lộ kết quả (v1.0.13).
  const formulas = chapter ? chapter.keyFormulas.filter((f) => !revealsAnswer(`${f.name} ${f.latex}`, question)) : [];
  const formulaNote =
    chapter && formulas.length > 0
      ? `Công thức trọng tâm của chương "${chapter.title}": ${formulas
          .slice(0, 2)
          .map((f) => `${f.name} ($${f.latex}$)`)
          .join("; ")}.`
      : "";

  const isGenericHint =
    !question.hint ||
    question.hint.includes("Đọc kỹ giả thiết, viết ra công thức liên quan trong chương này trước khi thay số");

  const tier1Content = !isGenericHint
    ? `${question.hint}${formulaNote ? ` ${formulaNote}` : ""}`
    : formulaNote ||
      `Đọc kỹ dữ kiện trong đề bài thuộc chuyên đề ${question.chapterTitle}, tóm tắt các đại lượng đã biết và xác định công thức liên hệ trước khi thay số.`;

  // Tier 2: First transformation step without spoiling final answer
  const steps = question.solutionSteps || [];
  let tier2Content: string;
  if (steps.length >= 2) {
    tier2Content = `Bắt đầu bằng bước đầu tiên: ${steps[0]}`;
  } else if (steps.length === 1) {
    tier2Content = `Hướng biến đổi chính: ${maskFinalResult(steps[0])}`;
  } else {
    tier2Content = "Biến đổi biểu thức về dạng quen thuộc và thay các giá trị đã cho vào công thức.";
  }

  // Tier 3: Outline of steps before final answer (or rubric checklist for essay/handwriting)
  let tier3Content: string;
  if (steps.length >= 3) {
    tier3Content = `Các bước trung gian cần đạt trước khi kết luận: ${steps
      .slice(0, steps.length - 1)
      .map((s, idx) => `Bước ${idx + 1}: ${s}`)
      .join(" ")}`;
  } else if (question.rubric && question.rubric.length > 0) {
    tier3Content = `Các ý bắt buộc cần trình bày để đạt điểm tối đa: ${question.rubric
      .map((r, i) => `(${i + 1}) ${r.label}`)
      .join(" • ")}.`;
  } else if (steps.length === 2) {
    tier3Content = `Sau Bước 1 (${steps[0]}), tiếp tục thực hiện bước cuối: ${maskFinalResult(steps[1])}`;
  } else {
    tier3Content =
      "Kiểm tra lại điều kiện xác định (nếu có), đơn vị đo và thay ngược kết quả tìm được vào đề bài để tự kiểm chứng trước khi nộp.";
  }

  return [
    {
      tier: 1,
      title: "Tầng 1 — Định hướng & Công thức",
      badge: "Giữ 90% XP",
      xpRetainPct: 90,
      content: tier1Content
    },
    {
      tier: 2,
      title: "Tầng 2 — Bước biến đổi đầu tiên",
      badge: "Giữ 70% XP",
      xpRetainPct: 70,
      content: tier2Content
    },
    {
      tier: 3,
      title: "Tầng 3 — Dàn ý chi tiết trước đáp số",
      badge: "Giữ 40% XP",
      xpRetainPct: 40,
      content: tier3Content
    }
  ];
}

export const HINT_XP_FACTORS: Record<HintTier, number> = {
  0: 1.0,
  1: 0.9,
  2: 0.7,
  3: 0.4
};

export const MISTAKE_MASTERY_BONUS_XP = 15;

export function computePracticeXp(params: {
  difficulty: Difficulty;
  isCorrect: boolean;
  hintTierUsed: HintTier;
  isMistakeReview?: boolean;
}): { xpEarned: number; xpFactor: number; bonusXp: number; label: string } {
  const { difficulty, isCorrect, hintTierUsed, isMistakeReview } = params;
  if (!isCorrect) {
    return {
      xpEarned: 5,
      xpFactor: 0,
      bonusXp: 0,
      label: "Nỗ lực luyện tập"
    };
  }

  const baseXp = 20 + difficulty * 8;
  const xpFactor = HINT_XP_FACTORS[hintTierUsed] ?? 1.0;
  const scaledBase = Math.max(5, Math.round(baseXp * xpFactor));
  const bonusXp = isMistakeReview && hintTierUsed <= 1 ? MISTAKE_MASTERY_BONUS_XP : 0;
  const xpEarned = scaledBase + bonusXp;

  let label = "Tự giải 100%";
  if (hintTierUsed === 1) label = "Dùng gợi ý Tầng 1 (90% XP)";
  else if (hintTierUsed === 2) label = "Dùng gợi ý Tầng 2 (70% XP)";
  else if (hintTierUsed === 3) label = "Dùng gợi ý Tầng 3 (40% XP)";

  if (bonusXp > 0) {
    label += ` + Thưởng khắc phục (+${bonusXp} XP)`;
  }

  return { xpEarned, xpFactor, bonusXp, label };
}

/** Tính lại một lượt làm một câu sau khi học sinh tự đối chiếu; giữ nguyên mã để thay bản đã lưu. */
export function regradeSingle(sub: SubmissionRecord, attempt: QuestionAttempt): { sub: SubmissionRecord; xpLabel: string } {
  const xp = computePracticeXp({
    difficulty: attempt.difficulty,
    isCorrect: attempt.isCorrect,
    hintTierUsed: attempt.hintTierUsed ?? 0,
    isMistakeReview: attempt.isMistakeReview
  });
  return {
    sub: {
      ...sub,
      score10: attempt.maxScore > 0 ? Number(((attempt.score / attempt.maxScore) * 10).toFixed(1)) : 0,
      totalPoints: attempt.score,
      correctCount: attempt.isCorrect ? 1 : 0,
      xpEarned: xp.xpEarned,
      attempts: [attempt]
    },
    xpLabel: xp.label
  };
}
