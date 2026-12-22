import { describe, expect, it } from "vitest";
import { CURRICULUM_CHAPTERS, getChaptersByGrade } from "../src/data/curriculum";
import { CURATED_QUESTIONS } from "../src/data/questionBank";
import { generateBatch, generateQuestion } from "../src/engine/generator";
import { gradeQuestion, parseNumericValue } from "../src/engine/grader";
import { buildLeaderboard, evaluateStudent } from "../src/engine/analytics";
import { createInitialDb, hashPassword, loginUser, registerUser, verifyPassword } from "../src/services/storage";
import { Difficulty, Grade, QuestionType } from "../src/types";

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
