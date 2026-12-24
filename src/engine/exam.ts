import { Difficulty, Grade, Question, QuestionType, SubmissionRecord } from "../types";
import { getChaptersByGrade } from "../data/curriculum";
import { getQuestionsByFilter } from "../data/questionBank";
import { shuffleOptions } from "./daily";
import { generateQuestion } from "./generator";

/** Tỉ lệ Nhận biết, Thông hiểu, Vận dụng, Vận dụng cao trong một đề. */
const LEVEL_SHARE = [0.4, 0.3, 0.2, 0.1];

/** Chia `count` câu cho 4 mức, tổng luôn đúng bằng `count`. */
export function splitLevels(count: number): [number, number, number, number] {
  const exact = LEVEL_SHARE.map((s) => s * count);
  const out = exact.map((v) => Math.floor(v + 1e-9));
  const order = [0, 1, 2, 3].sort((a, b) => exact[b] - out[b] - (exact[a] - out[a]));
  const missing = count - out.reduce((s, v) => s + v, 0);
  for (let i = 0; i < missing; i++) out[order[i]]++;
  return out as [number, number, number, number];
}

function splitTypes(count: number): QuestionType[] {
  const essay = Math.max(1, Math.floor(count * 0.2));
  const short = Math.floor(count * 0.25);
  const mcq = count - essay - short - 1;
  return [
    ...Array<QuestionType>(mcq).fill("mcq"),
    ...Array<QuestionType>(short).fill("short_answer"),
    ...Array<QuestionType>(essay).fill("essay"),
    "handwriting"
  ];
}

function shuffled<T>(list: T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Ra đề: đúng tỉ lệ mức độ, rải đều các chương, ưu tiên câu biên soạn sẵn học sinh chưa gặp.
 * Hết câu chưa gặp thì sinh câu mới, nên làm lại nhiều lần vẫn không trùng đề.
 */
export function buildExam(params: {
  userId: string;
  submissions: SubmissionRecord[];
  grade: Grade;
  chapterId?: string;
  count: number;
}): Question[] {
  const { userId, submissions, grade, chapterId, count } = params;
  const seen = new Set(submissions.filter((s) => s.userId === userId).flatMap((s) => s.attempts.map((a) => a.questionId)));
  const levels = splitLevels(count).flatMap((n, i) => Array<Difficulty>(n).fill((i + 1) as Difficulty));
  const chapters = chapterId ? [chapterId] : shuffled(getChaptersByGrade(grade).map((c) => c.id));
  const prompts = new Set<string>();

  return splitTypes(count).map((type, i) => {
    const cid = chapters[i % chapters.length];
    const difficulty = levels[i];
    const fresh = shuffled(getQuestionsByFilter({ grade, chapterId: cid, difficulty, type })).find(
      (q) => !seen.has(q.id) && !prompts.has(q.prompt)
    );
    let question = fresh ?? generateQuestion(grade, cid, difficulty, type);
    for (let k = 0; prompts.has(question.prompt) && k < 30; k++) question = generateQuestion(grade, cid, difficulty, type);
    prompts.add(question.prompt);
    return shuffleOptions(question);
  });
}
