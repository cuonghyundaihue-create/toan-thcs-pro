import data from "./paperExams.json";
import type { PaperExam } from "../engine/paperExam";
import type { Question } from "../types";

export const PAPER_EXAMS = data as PaperExam[];

export function paperQuestionById(id: string): Question | null {
  if (!id.startsWith("de-g")) return null;
  for (const e of PAPER_EXAMS) {
    const q = e.questions.find((x) => x.id === id);
    if (q) {
      return {
        id: q.id,
        grade: e.grade,
        chapterId: q.chapterId,
        chapterTitle: q.chapterTitle,
        difficulty: q.difficulty,
        type: "handwriting",
        prompt: q.prompt,
        solutionSteps: q.steps,
        finalAnswerDisplay: q.answer,
        rubric: q.rubric,
        maxPoints: q.points,
        hint: q.steps[0]
      };
    }
  }
  return null;
}
