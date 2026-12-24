import { ContentSource } from "../engine/daily";
import { generateQuestion } from "../engine/generator";
import { Difficulty, MistakeItem, Question } from "../types";
import { getChaptersByGrade } from "./curriculum";
import { CURATED_QUESTIONS, getQuestionById } from "./questionBank";

/**
 * Câu tự luận / viết tay có đúng một đáp số nên có thể hỏi nhanh bằng ô điền đáp số.
 * Giá trị là phần đề viết lại khi đề gốc có câu "trình bày viết tay" hoặc hỏi nhiều ý.
 */
const QUICK_FROM_WRITTEN: Record<string, string | true> = {
  "q-g6c1-5": true,
  "q-g6c1-6": "Tìm số tự nhiên $x$ biết $3^{x+1} - 3^x = 162$.",
  "q-g6c2-5": true,
  "q-g6c3-5": true,
  "q-g6c3-6": true,
  "q-g6c4-5": true,
  "q-g6c4-6":
    "Một sân trường hình chữ nhật dài $40\\text{ m}$, rộng $25\\text{ m}$. Người ta làm một lối đi rộng $2\\text{ m}$ xung quanh bên trong sân, phần còn lại trồng cỏ. Tính diện tích phần trồng cỏ ($\\text{m}^2$).",
  "q-g6c5-6": true,
  "q-g7c3-6": true,
  "q-g7c4-5": true,
  "q-g7c5-5": true,
  "q-g8c1-5": true,
  "q-g8c1-6": "Tìm giá trị nhỏ nhất của đa thức $P(x) = x^2 - 8x + 21$.",
  "q-g8c3-5": true,
  "q-g8c4-5": true,
  "q-g9c1-5": true,
  "q-g9c2-6": true,
  "q-g9c3-6": true,
  "q-g9c4-5": true,
  "q-g9c5-5": true
};

/** Mức độ mà bộ sinh bài thật sự phân biệt; các chương còn lại chỉ có một dạng, coi là Thông hiểu. */
const GENERATOR_LEVELS: Record<string, Difficulty[]> = {
  "g6-c1": [1, 2, 3, 4],
  "g6-c2": [2, 3],
  "g6-c3": [2, 3],
  "g9-c3": [2, 3]
};

export function toQuickQuestion(q: Question): Question | null {
  if (q.type === "mcq" || q.type === "short_answer") return q;
  const rewrite = QUICK_FROM_WRITTEN[q.id];
  if (!rewrite || q.expectedNumeric === undefined) return null;
  return {
    ...q,
    type: "short_answer",
    prompt: rewrite === true ? q.prompt : rewrite,
    rubric: undefined,
    maxPoints: 1
  };
}

export function nearestGeneratorLevel(chapterId: string, wanted: Difficulty): Difficulty {
  const levels = GENERATOR_LEVELS[chapterId] || [2];
  return levels.reduce((best, l) => (Math.abs(l - wanted) < Math.abs(best - wanted) ? l : best), levels[0]);
}

export const mathContent: ContentSource = {
  chapters: getChaptersByGrade,
  quickQuestions: (chapterId) =>
    CURATED_QUESTIONS.filter((q) => q.chapterId === chapterId)
      .map(toQuickQuestion)
      .filter((q): q is Question => q !== null),
  generate: (grade, chapterId, difficulty) =>
    generateQuestion(
      grade,
      chapterId,
      nearestGeneratorLevel(chapterId, difficulty),
      Math.random() < 0.5 ? "mcq" : "short_answer"
    ),
  questionForMistake: (item: MistakeItem) => {
    const curated = getQuestionById(item.questionId);
    if (curated) return toQuickQuestion(curated);
    const type = item.type === "mcq" ? "mcq" : "short_answer";
    return { ...generateQuestion(item.grade, item.chapterId, item.difficulty, type), id: item.questionId };
  }
};
