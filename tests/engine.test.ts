import { describe, expect, it } from "vitest";
import { CURRICULUM_CHAPTERS, getChaptersByGrade } from "../src/data/curriculum";
import { CURATED_QUESTIONS } from "../src/data/questionBank";
import { generateBatch, generateQuestion } from "../src/engine/generator";
import { gradeQuestion, parseNumericValue } from "../src/engine/grader";
import { buildLeaderboard, evaluateStudent } from "../src/engine/analytics";
import { createInitialDb, hashPassword, loginUser, registerUser, verifyPassword } from "../src/services/storage";
import { Difficulty, Grade, QuestionType, SubmissionRecord } from "../src/types";
import { buildProgressiveHints, computePracticeXp, MISTAKE_MASTERY_BONUS_XP } from "../src/engine/hints";
import { buildMistakeNotebook, resolveReviewQuestion } from "../src/engine/mistakes";
import { getQuestionById } from "../src/data/questionBank";
import { getChapterById } from "../src/data/curriculum";

describe("Curriculum & Curated Question Bank (GDPT 2018)", () => {
  it("covers all 4 grades (6, 7, 8, 9) with 5 chapters each = 20 chapters", () => {
    expect(CURRICULUM_CHAPTERS.length).toBe(20);
    for (const g of [6, 7, 8, 9] as Grade[]) {
      expect(getChaptersByGrade(g).length).toBe(5);
    }
  });

  it("has at least 120 curated questions covering all 20 chapters and all 4 types", () => {
    expect(CURATED_QUESTIONS.length).toBeGreaterThanOrEqual(120);
    const types = new Set(CURATED_QUESTIONS.map((q) => q.type));
    expect(types.has("mcq")).toBe(true);
    expect(types.has("short_answer")).toBe(true);
    expect(types.has("essay")).toBe(true);
    expect(types.has("handwriting")).toBe(true);

    for (const ch of CURRICULUM_CHAPTERS) {
      const count = CURATED_QUESTIONS.filter((q) => q.chapterId === ch.id).length;
      expect(count).toBeGreaterThanOrEqual(6);
    }
  });
});

describe("Procedural Math Generator", () => {
  it("generates valid questions for every chapter, difficulty 1..4, and all 4 types", () => {
    const diffs: Difficulty[] = [1, 2, 3, 4];
    const types: QuestionType[] = ["mcq", "short_answer", "essay", "handwriting"];
    for (const ch of CURRICULUM_CHAPTERS) {
      const d = diffs[ch.order % 4];
      const t = types[ch.order % 4];
      const q = generateQuestion(ch.grade, ch.id, d, t);
      expect(q.grade).toBe(ch.grade);
      expect(q.chapterId).toBe(ch.id);
      expect(q.solutionSteps.length).toBeGreaterThan(0);
      if (t === "mcq") {
        expect(q.options?.length).toBe(4);
        expect(q.correctOptionIndex).toBeGreaterThanOrEqual(0);
        expect(q.correctOptionIndex).toBeLessThan(4);
      }
      if (t === "essay" || t === "handwriting") {
        expect(q.rubric?.length).toBeGreaterThan(0);
      }
    }
    const batch = generateBatch(9, 12);
    expect(batch.length).toBe(12);
  });
});

describe("Grading Engine (MCQ, Short Answer, Essay, Handwriting)", () => {
  it("parses equivalent fractions and decimals accurately", () => {
    expect(parseNumericValue("3/4")).toBeCloseTo(0.75);
    expect(parseNumericValue("0,75")).toBeCloseTo(0.75);
    expect(parseNumericValue("x = 12")).toBe(12);
    expect(parseNumericValue("45%")).toBe(45);
  });

  it("grades MCQ, short answer, essay, and handwriting accurately", () => {
    const mcq = CURATED_QUESTIONS.find((q) => q.type === "mcq")!;
    expect(gradeQuestion(mcq, { selectedOptionIndex: mcq.correctOptionIndex }).isCorrect).toBe(true);
    expect(gradeQuestion(mcq, { selectedOptionIndex: ((mcq.correctOptionIndex || 0) + 1) % 4 }).isCorrect).toBe(false);

    const shortQ = CURATED_QUESTIONS.find((q) => q.id === "q-g6c3-2")!; // 7/10 = 0.7
    expect(gradeQuestion(shortQ, { userAnswerText: "0.7" }).isCorrect).toBe(true);
    expect(gradeQuestion(shortQ, { userAnswerText: "7/10" }).isCorrect).toBe(true);
    expect(gradeQuestion(shortQ, { userAnswerText: "14/20" }).isCorrect).toBe(true);
    expect(gradeQuestion(shortQ, { userAnswerText: "0.5" }).isCorrect).toBe(false);

    const essayQ = CURATED_QUESTIONS.find((q) => q.id === "q-g8c1-5")!;
    const essayRes = gradeQuestion(essayQ, { userAnswerText: "Ta có (x - 3)^2 = 0 ⇒ x - 3 = 0 ⇒ x = 3" });
    expect(essayRes.score).toBeGreaterThanOrEqual(1.5);
    expect(essayRes.isCorrect).toBe(true);

    const hwQ = CURATED_QUESTIONS.find((q) => q.type === "handwriting")!;
    const hwRes = gradeQuestion(hwQ, {
      handwritingImages: ["data:image/png;base64,iVBORw0KGgo="],
      checkedRubricIds: hwQ.rubric?.map((r) => r.id)
    });
    expect(hwRes.score).toBe(hwQ.maxPoints);
    expect(hwRes.isCorrect).toBe(true);
  });
});

describe("Auth (PBKDF2) & Analytics Reconciliation", () => {
  it("hashes & verifies passwords securely and supports demo + new user registration", async () => {
    const { hash, salt } = await hashPassword("secret123");
    expect(await verifyPassword("secret123", hash, salt)).toBe(true);
    expect(await verifyPassword("wrong", hash, salt)).toBe(false);

    const db = await createInitialDb();
    const loginOk = await loginUser(db, "hocsinh", "123456");
    expect(loginOk.ok).toBe(true);

    const loginFail = await loginUser(db, "hocsinh", "000000");
    expect(loginFail.ok).toBe(false);

    const reg = await registerUser(db, {
      fullName: "Học sinh Test",
      username: "testuser",
      password: "pass1234",
      grade: 9,
      dailyGoalMinutes: 45
    });
    expect(reg.ok).toBe(true);
  });

  it("reconciles totals with detail records 100% accurately", async () => {
    const db = await createInitialDb();
    const user = db.users[0];
    const evalRes = evaluateStudent(user, db.submissions, 8);
    const userSubs = db.submissions.filter((s) => s.userId === user.id && s.grade === 8);
    const allAttempts = userSubs.flatMap((s) => s.attempts);

    expect(evalRes.totalSubmissions).toBe(userSubs.length);
    expect(evalRes.totalQuestionsAnswered).toBe(allAttempts.length);
    expect(evalRes.totalCorrect).toBe(allAttempts.filter((a) => a.isCorrect).length);

    const sumDiffAttempts = evalRes.difficultyStats.reduce((s, d) => s + d.attempts, 0);
    expect(sumDiffAttempts).toBe(evalRes.totalQuestionsAnswered);

    const lb = buildLeaderboard(db.users, db.submissions, user.id, "week", "all");
    expect(lb.some((e) => e.isCurrentUser)).toBe(true);
    expect(lb[0].rank).toBe(1);
  });
});

describe("Progressive Step-by-Step Hints & XP Engine (v1.0.1)", () => {
  it("always produces 3 structured tiers with valid XP retention percentages", () => {
    for (const q of CURATED_QUESTIONS.slice(0, 20)) {
      const ch = getChapterById(q.chapterId);
      const hints = buildProgressiveHints(q, ch);
      expect(hints).toHaveLength(3);
      expect(hints.map((h) => h.tier)).toEqual([1, 2, 3]);
      expect(hints.map((h) => h.xpRetainPct)).toEqual([90, 70, 40]);
      for (const h of hints) {
        expect(h.content.trim().length).toBeGreaterThan(15);
      }
    }
  });

  it("computes exact XP across all difficulties, hint tiers, and mistake review bonus", () => {
    // Difficulty 2 => base XP = 20 + 2*8 = 36
    expect(computePracticeXp({ difficulty: 2, isCorrect: true, hintTierUsed: 0 }).xpEarned).toBe(36);
    expect(computePracticeXp({ difficulty: 2, isCorrect: true, hintTierUsed: 1 }).xpEarned).toBe(Math.round(36 * 0.9));
    expect(computePracticeXp({ difficulty: 2, isCorrect: true, hintTierUsed: 2 }).xpEarned).toBe(Math.round(36 * 0.7));
    expect(computePracticeXp({ difficulty: 2, isCorrect: true, hintTierUsed: 3 }).xpEarned).toBe(Math.round(36 * 0.4));

    // Wrong answer always gives 5 XP encouragement
    expect(computePracticeXp({ difficulty: 4, isCorrect: false, hintTierUsed: 0 }).xpEarned).toBe(5);
    expect(computePracticeXp({ difficulty: 4, isCorrect: false, hintTierUsed: 3, isMistakeReview: true }).xpEarned).toBe(5);

    // Mistake review mastery bonus (+15 XP) only when correct and hintTierUsed <= 1
    const r0 = computePracticeXp({ difficulty: 3, isCorrect: true, hintTierUsed: 0, isMistakeReview: true });
    expect(r0.bonusXp).toBe(MISTAKE_MASTERY_BONUS_XP);
    expect(r0.xpEarned).toBe(44 + 15);

    const r1 = computePracticeXp({ difficulty: 3, isCorrect: true, hintTierUsed: 1, isMistakeReview: true });
    expect(r1.bonusXp).toBe(MISTAKE_MASTERY_BONUS_XP);
    expect(r1.xpEarned).toBe(Math.round(44 * 0.9) + 15);

    const r2 = computePracticeXp({ difficulty: 3, isCorrect: true, hintTierUsed: 2, isMistakeReview: true });
    expect(r2.bonusXp).toBe(0);
    expect(r2.xpEarned).toBe(Math.round(44 * 0.7));
  });

  it("verifies mathematical accuracy of corrected Grade 9 system of equations q-g9c1-5", () => {
    const q = getQuestionById("q-g9c1-5");
    expect(q).toBeDefined();
    // Perimeter = 40 => x + y = 20; (x + 4) = 4(y - 4) => x - 4y = -20
    // Exact integer solution: y = 8, x = 12, Area = 96
    const y = (20 - -20) / 5;
    const x = 20 - y;
    expect(x).toBe(12);
    expect(y).toBe(8);
    expect(2 * (x + y)).toBe(40);
    expect(x + 4).toBe(4 * (y - 4));
    expect(x * y).toBe(96);
    expect(q!.expectedNumeric).toBe(96);
    expect(q!.solutionSteps.join(" ")).not.toContain("Khoan kiểm tra lại");
  });
});

describe("Smart Mistake Notebook & Spaced Review Engine (v1.0.1)", () => {
  const makeSub = (
    id: string,
    qId: string,
    isCorrect: boolean,
    ts: string,
    hintTierUsed?: 0 | 1 | 2 | 3
  ): SubmissionRecord => ({
    id,
    userId: "u1",
    mode: "practice",
    title: "Test",
    grade: 8,
    chapterId: "g8-c4",
    startedAt: ts,
    submittedAt: ts,
    durationSeconds: 60,
    score10: isCorrect ? 10 : 0,
    totalPoints: isCorrect ? 1 : 0,
    maxPoints: 1,
    correctCount: isCorrect ? 1 : 0,
    totalQuestions: 1,
    xpEarned: isCorrect ? 36 : 5,
    attempts: [
      {
        questionId: qId,
        grade: 8,
        chapterId: "g8-c4",
        chapterTitle: "Tứ giác & Định lý Thalès",
        difficulty: 2,
        type: "mcq",
        prompt: "Test prompt",
        score: isCorrect ? 1 : 0,
        maxScore: 1,
        isCorrect,
        feedback: isCorrect ? "Đúng" : "Sai",
        finalAnswerDisplay: "$8$",
        solutionSteps: ["Bước 1"],
        hintTierUsed,
        timestamp: ts
      }
    ]
  });

  it("tracks active mistakes, resolves them upon correct review (<= Tier 1), and escalates re-errors", () => {
    const subs: SubmissionRecord[] = [
      makeSub("s1", "q-g8c4-3", false, "2026-12-20T08:00:00Z"),
      makeSub("s2", "q-g8c3-3", false, "2026-12-20T09:00:00Z"),
      // Answering q-g8c4-3 correctly with Tier 2 hint should NOT resolve it yet
      makeSub("s3", "q-g8c4-3", true, "2026-12-21T08:00:00Z", 2),
      // Answering q-g8c3-3 correctly with Tier 1 hint resolves it
      makeSub("s4", "q-g8c3-3", true, "2026-12-21T09:00:00Z", 1)
    ];

    const nb = buildMistakeNotebook("u1", subs, new Date("2026-12-22T00:00:00Z").getTime());
    expect(nb.totalTracked).toBe(2);
    expect(nb.activeMistakes).toHaveLength(1);
    expect(nb.activeMistakes[0].questionId).toBe("q-g8c4-3");
    expect(nb.resolvedMistakes).toHaveLength(1);
    expect(nb.resolvedMistakes[0].questionId).toBe("q-g8c3-3");
    expect(nb.resolutionRate).toBe(50);

    // Re-error on q-g8c3-3 brings it back to active with high priority
    const subs2 = [...subs, makeSub("s5", "q-g8c3-3", false, "2026-12-22T08:00:00Z")];
    const nb2 = buildMistakeNotebook("u1", subs2, new Date("2026-12-22T09:00:00Z").getTime());
    expect(nb2.activeMistakes).toHaveLength(2);
    expect(nb2.activeMistakes[0].questionId).toBe("q-g8c3-3");
    expect(nb2.activeMistakes[0].priority).toBe("high");
    expect(nb2.activeMistakes[0].wrongCount).toBe(2);
    expect(nb2.resolutionRate).toBe(0);

    // resolveReviewQuestion returns curated question for known IDs
    const resolvedQ = resolveReviewQuestion(nb2.activeMistakes[0]);
    expect(resolvedQ.id).toBe("q-g8c3-3");
    expect(resolvedQ.options?.length).toBe(4);
  });
});
