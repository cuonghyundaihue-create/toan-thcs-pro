import { CommonMistake, Difficulty, Grade, Question, QuestionType, RubricCriterion } from "../types";
import { CURRICULUM_CHAPTERS, getChapterById } from "../data/curriculum";
import { MATH_TEMPLATES } from "../data/mathTemplates";
import { MATH_TEMPLATES_2 } from "../data/mathTemplates2";
import { randInt, type Level } from "../data/templateKit";

/**
 * Bốn phương án: đáp số, các lỗi hay mắc, rồi mới tới số lân cận nếu còn thiếu.
 */
function makeMcqOptions(correct: number, wrong: number[], format: (v: number) => string, unit: string, positive: boolean) {
  const isPercent = unit === "\\%";
  // Độ dài, diện tích, góc, phần trăm, số lượng không thể âm hay bằng 0; phần trăm không quá 100
  const plausible = (v: number) => !(positive && v <= 0) && !(isPercent && v > 100) && !(unit === "^\\circ" && v >= 360);
  const values = new Set<number>([correct]);
  for (const v of wrong) if (values.size < 4 && plausible(v)) values.add(v);
  const near = [1, -1, 2, -2, 3, -3, 4, -4, 5, -5, 6, -6, 10, -10].sort(() => Math.random() - 0.5);
  for (const d of near) if (values.size < 4 && plausible(correct + d)) values.add(correct + d);
  const list = Array.from(values);
  for (let i = list.length - 1; i > 0; i--) {
    const j = randInt(0, i);
    [list[i], list[j]] = [list[j], list[i]];
  }
  return { options: list.map(format), correctIndex: list.indexOf(correct) };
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

let sequence = randInt(0, 8999);

/** Các dạng bài của một chương ở một mức, theo thứ tự thêm vào. */
export function templatesOf(chapterId: string, difficulty: Difficulty): Level[] {
  return [MATH_TEMPLATES, MATH_TEMPLATES_2].map((set) => set[chapterId][difficulty - 1]);
}

export function generateQuestion(
  grade: Grade,
  chapterId?: string,
  difficulty: Difficulty = 2,
  type: QuestionType = "mcq",
  form?: number // chọn sẵn một dạng; bỏ trống thì lấy ngẫu nhiên
): Question {
  const gradeChapters = CURRICULUM_CHAPTERS.filter((c) => c.grade === grade);
  const chapter = (chapterId && getChapterById(chapterId)) || gradeChapters[randInt(0, gradeChapters.length - 1)];
  const forms = templatesOf(chapter.id, difficulty);
  const made = forms[form ?? randInt(0, forms.length - 1)]();
  const unit = made.unit ?? "";
  const format = (v: number) => `$${v}${unit}$`;
  const maxPoints = type === "essay" || type === "handwriting" ? 2 : 1;

  // Có đơn vị trong công thức, hoặc đáp số kèm chữ như "12 ngày", thì đáp số phải dương
  const positive = Boolean(unit) || /^\$\d+\$ \p{L}/u.test(made.show ?? "");

  const seen = new Set<number>([made.a]);
  const commonMistakes: CommonMistake[] = [];
  for (const [value, why] of made.w) {
    if (!Number.isInteger(value) || seen.has(value) || (positive && value <= 0)) continue;
    seen.add(value);
    commonMistakes.push({ value, option: format(value), why });
  }

  const question: Question = {
    id: `gen-${chapter.id}-${Date.now()}-${1000 + (sequence++ % 9000)}`,
    grade: chapter.grade,
    chapterId: chapter.id,
    chapterTitle: chapter.title,
    difficulty,
    type,
    prompt: made.p,
    acceptedAnswers: [String(made.a)],
    expectedNumeric: made.a,
    hint: made.hint,
    solutionSteps: made.s,
    finalAnswerDisplay: made.show ?? format(made.a),
    maxPoints,
    diagramId: made.diagramId,
    isGenerated: true,
    commonMistakes
  };
  if (type === "mcq") {
    const { options, correctIndex } = makeMcqOptions(made.a, commonMistakes.flatMap((m) => (m.value === undefined ? [] : [m.value])), format, unit, positive);
    question.options = options;
    question.correctOptionIndex = correctIndex;
  } else if (type === "essay" || type === "handwriting") {
    question.rubric = buildRubric(String(made.a), String(made.key), maxPoints);
  }
  return question;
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
