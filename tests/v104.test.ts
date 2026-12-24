import { describe, expect, it } from "vitest";
import { buildExam, splitLevels } from "../src/engine/exam";
import { conclusionStatus, gradeQuestion, suggestRubric } from "../src/engine/grader";
import { gapChapters, nextPlacementLevel, placementChapters, placementResults } from "../src/engine/placement";
import { buildDailyPlan, openGaps } from "../src/engine/daily";
import { regradeSingle } from "../src/engine/hints";
import { mathContent } from "../src/data/mathContent";
import { generateQuestion } from "../src/engine/generator";
import { CURATED_QUESTIONS } from "../src/data/questionBank";
import { CURRICULUM_CHAPTERS } from "../src/data/curriculum";
import { Grade, QuestionAttempt, SubmissionRecord, UserProfile } from "../src/types";

const user = { id: "u1", grade: 8, completedChapterIds: [] as string[] } as UserProfile;
const sub = (attempts: Partial<QuestionAttempt>[]): SubmissionRecord =>
  ({ id: "s", userId: "u1", submittedAt: new Date().toISOString(), attempts, xpEarned: 0, title: "" }) as unknown as SubmissionRecord;

describe("Ra đề kiểm tra", () => {
  it("chia mức độ luôn đủ số câu", () => {
    for (let n = 4; n <= 30; n++) expect(splitLevels(n).reduce((a, b) => a + b, 0)).toBe(n);
    expect(splitLevels(10)).toEqual([4, 3, 2, 1]);
  });

  it("đủ câu, không trùng đề bài, không trùng mã, đúng tỉ lệ, rải mọi chương", () => {
    for (const grade of [6, 7, 8, 9] as Grade[]) {
      const ids = CURRICULUM_CHAPTERS.filter((c) => c.grade === grade).map((c) => c.id);
      for (const count of [6, 10, 12]) {
        const exam = buildExam({ userId: "u1", submissions: [], grade, count });
        expect(exam).toHaveLength(count);
        expect(new Set(exam.map((q) => q.id)).size).toBe(count);
        expect(new Set(exam.map((q) => q.prompt)).size).toBe(count);
        expect([1, 2, 3, 4].map((d) => exam.filter((q) => q.difficulty === d).length)).toEqual(splitLevels(count));
        expect(new Set(exam.map((q) => q.chapterId)).size).toBe(Math.min(count, ids.length));
        expect(exam.filter((q) => q.type === "handwriting")).toHaveLength(1);
      }
      const one = buildExam({ userId: "u1", submissions: [], grade, chapterId: ids[0], count: 6 });
      expect(one.every((q) => q.chapterId === ids[0])).toBe(true);
    }
  });

  it("làm lại 10 lần không gặp lại câu cũ", () => {
    const submissions: SubmissionRecord[] = [];
    const seen = new Set<string>();
    for (let i = 0; i < 10; i++) {
      const exam = buildExam({ userId: "u1", submissions, grade: 8, count: 12 });
      for (const q of exam) {
        expect(seen.has(q.id)).toBe(false);
        seen.add(q.id);
      }
      submissions.push(sub(exam.map((q) => ({ questionId: q.id }))));
    }
  });
});

describe("Chấm tự luận", () => {
  const written = [
    ...CURATED_QUESTIONS.filter((q) => q.type === "essay" || q.type === "handwriting"),
    ...CURRICULUM_CHAPTERS.flatMap((c) =>
      ([1, 2, 3, 4] as const).flatMap((d) => [0, 1, 2].map(() => generateQuestion(c.grade, c.id, d, "essay")))
    )
  ];

  it("đáp số đúng được nhận, đáp số sai bị phát hiện, trên mọi câu có đáp số bằng số", () => {
    const bad: string[] = [];
    for (const q of written) {
      if (q.expectedNumeric === undefined) continue;
      const right = `Ta có bài giải\nĐáp số: ${q.finalAnswerDisplay.replace(/\$/g, "")}`;
      if (conclusionStatus(q, { userAnswerText: `x = ${q.expectedNumeric}` }) === "wrong") bad.push(`${q.id} số`);
      if (conclusionStatus(q, { userAnswerText: right }) !== "right") bad.push(`${q.id}: ${q.finalAnswerDisplay} (${q.expectedNumeric})`);
      if (conclusionStatus(q, { userAnswerText: `x = ${q.expectedNumeric + 1}` }) !== "wrong") bad.push(`${q.id} sai`);
    }
    expect(bad).toEqual([]);
  });

  it("đáp án nhiều giá trị mà ghi thiếu thì để học sinh tự đối chiếu; số ở bước giữa không tính là đáp số", () => {
    const two = CURATED_QUESTIONS.find((q) => q.id === "q-g7c1-5")!;
    expect(conclusionStatus(two, { userAnswerText: "x = 3 hoặc x = -2" })).toBe("right");
    expect(conclusionStatus(two, { userAnswerText: "x = 3" })).toBe("unknown");
    expect(conclusionStatus(two, { userAnswerText: "2x = 3 + 5 = 8" })).toBe("wrong");
  });

  const essay = written.find((q) => q.type === "essay" && q.expectedNumeric !== undefined && q.rubric!.length > 1)!;
  const all = essay.rubric!.map((r) => r.id);

  it("tích hết mọi ý nhưng đáp số sai thì không được điểm ý đáp số", () => {
    const wrong = gradeQuestion(essay, { userAnswerText: `x = ${essay.expectedNumeric! + 7}`, checkedRubricIds: all });
    expect(wrong.score).toBeLessThan(essay.maxPoints);
    expect(wrong.checkedRubricIds).not.toContain(all[all.length - 1]);
    const right = gradeQuestion(essay, { userAnswerText: `x = ${essay.expectedNumeric}`, checkedRubricIds: all });
    expect(right.score).toBe(essay.maxPoints);
  });

  it("chỉ gõ từ chung chung hoặc bỏ trống thì không có điểm", () => {
    expect(suggestRubric(essay, "ta có áp dụng theo =")).toEqual([]);
    expect(gradeQuestion(essay, { userAnswerText: "ta có =" }).score).toBe(0);
    expect(gradeQuestion(essay, { userAnswerText: " ", checkedRubricIds: all }).score).toBe(0);
  });

  it("viết tay chỉ có ảnh thì chờ tự đối chiếu, tích đủ thì đủ điểm", () => {
    const hw = written.find((q) => q.type === "handwriting")!;
    expect(gradeQuestion(hw, { handwritingImages: ["x"] }).score).toBe(0);
    expect(gradeQuestion(hw, { handwritingImages: ["x"], checkedRubricIds: hw.rubric!.map((r) => r.id) }).score).toBe(hw.maxPoints);
  });

  it("tự đối chiếu giữ nguyên mã lượt làm và tính lại điểm", () => {
    const a = gradeQuestion(essay, { userAnswerText: `x = ${essay.expectedNumeric}`, checkedRubricIds: all });
    const next = regradeSingle({ ...sub([a]), id: "giu-ma" }, a);
    expect(next.sub.id).toBe("giu-ma");
    expect(next.sub.score10).toBe(10);
    expect(next.sub.xpEarned).toBeGreaterThan(0);
  });
});

describe("Kiểm tra đầu vào", () => {
  it("hỏi kiến thức lớp dưới, lớp 6 dùng chính lớp 6", () => {
    expect(placementChapters(8, mathContent).every((c) => c.grade === 7)).toBe(true);
    expect(placementChapters(6, mathContent).every((c) => c.grade === 6)).toBe(true);
    expect(placementChapters(9, mathContent)).toHaveLength(5);
  });

  it("đúng thì khó lên, sai thì dễ xuống, mỗi chương hai câu", () => {
    const at = (difficulty: 1 | 2 | 3, isCorrect: boolean) => nextPlacementLevel({ chapterId: "c", difficulty, isCorrect });
    expect([at(2, true), at(2, false), at(3, true), at(1, false)]).toEqual([3, 1, null, null]);
  });

  it("xếp đúng bốn mức và chỗ hổng nặng đứng trước", () => {
    const r = placementResults([
      { chapterId: "a", difficulty: 2, isCorrect: true }, { chapterId: "a", difficulty: 3, isCorrect: true },
      { chapterId: "b", difficulty: 2, isCorrect: true }, { chapterId: "b", difficulty: 3, isCorrect: false },
      { chapterId: "c", difficulty: 2, isCorrect: false }, { chapterId: "c", difficulty: 1, isCorrect: true },
      { chapterId: "d", difficulty: 2, isCorrect: false }, { chapterId: "d", difficulty: 1, isCorrect: false }
    ]);
    expect(r.map((x) => x.level)).toEqual(["solid", "good", "review", "gap"]);
    expect(gapChapters(r)).toEqual(["d", "c"]);
  });

  it("bài học hôm nay có câu bù, làm vững thì thôi", () => {
    const u = { ...user, gapChapterIds: ["g7-c1", "g7-c2", "g7-c3", "khong-co"] };
    const plan = buildDailyPlan({ user: u, submissions: [], content: mathContent }).items;
    expect(plan.filter((i) => i.reason === "gap").map((i) => i.question.chapterId).sort()).toEqual(["g7-c1", "g7-c2"]);
    const done = Array.from({ length: 6 }, () => ({ chapterId: "g7-c1", isCorrect: true, hintTierUsed: 0 }) as QuestionAttempt);
    expect(openGaps(u, done, mathContent).map((c) => c.id)).toEqual(["g7-c2", "g7-c3"]);
  });
});
