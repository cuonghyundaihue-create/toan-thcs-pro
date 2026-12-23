import { describe, expect, it } from "vitest";
import { CURRICULUM_CHAPTERS, getChaptersByGrade } from "../src/data/curriculum";
import { CURATED_QUESTIONS } from "../src/data/questionBank";
import { mathContent } from "../src/data/mathContent";
import { buildDailyPlan, DAILY_SIZE, targetDifficulty } from "../src/engine/daily";
import { evaluateStudent } from "../src/engine/analytics";
import { generateQuestion } from "../src/engine/generator";
import { gradeQuestion } from "../src/engine/grader";
import { buildMistakeNotebook } from "../src/engine/mistakes";
import { bumpStreak, monthKey, rolloverXp, weekKey } from "../src/services/storage";
import { Difficulty, Question, QuestionAttempt, SubmissionRecord, UserProfile } from "../src/types";

const DAY = 86400000;
const NOW = new Date(2026, 11, 23, 16, 0).getTime();

const user = (patch: Partial<UserProfile> = {}): UserProfile => ({
  id: "u1", username: "u1", fullName: "U", passwordHash: "", passwordSalt: "", grade: 8, dailyGoalMinutes: 30,
  avatarColor: "#000", createdAt: "", lastActiveDate: "2026-12-23", streakDays: 3, xp: 0, weeklyXp: 0, monthlyXp: 0,
  completedChapterIds: [], totalStudySeconds: 0, badges: [], ...patch
});

const sub = (q: Question, isCorrect: boolean, atMs: number, seconds = 60): SubmissionRecord => {
  const ts = new Date(atMs).toISOString();
  const attempt: QuestionAttempt = {
    ...gradeQuestion(q, {}), isCorrect, score: isCorrect ? 1 : 0, timestamp: ts
  };
  return {
    id: `s-${q.id}-${atMs}`, userId: "u1", mode: "practice", title: "", grade: q.grade, chapterId: q.chapterId,
    startedAt: ts, submittedAt: ts, durationSeconds: seconds, score10: 0, totalPoints: 0, maxPoints: 1,
    correctCount: 0, totalQuestions: 1, xpEarned: 10, attempts: [attempt]
  };
};
const byId = (id: string) => CURATED_QUESTIONS.find((q) => q.id === id)!;
const right = (q: Question) =>
  gradeQuestion(q, q.type === "mcq" ? { selectedOptionIndex: q.correctOptionIndex } : { userAnswerText: String(q.expectedNumeric) });

describe("Bài học hôm nay", () => {
  it("luôn đủ 8 câu khác nhau, đúng khối, tự chấm được, ở mọi chương và nhiều lần sinh", () => {
    for (const ch of CURRICULUM_CHAPTERS) {
      for (let k = 0; k < 15; k++) {
        const { items, focus } = buildDailyPlan({
          user: user({ grade: ch.grade, focusChapterId: ch.id }), submissions: [], content: mathContent, nowMs: NOW
        });
        expect(focus.id).toBe(ch.id);
        expect(items).toHaveLength(DAILY_SIZE);
        expect(new Set(items.map((i) => i.question.prompt)).size).toBe(DAILY_SIZE);
        for (const { question: q } of items) {
          expect(q.grade).toBe(ch.grade);
          expect(["mcq", "short_answer"]).toContain(q.type);
          expect(right(q).isCorrect).toBe(true);
        }
      }
    }
  });

  it("học sinh mới, chưa chọn chương thì chỉ gặp chương đầu tiên", () => {
    const { items } = buildDailyPlan({ user: user(), submissions: [], content: mathContent, nowMs: NOW });
    expect(new Set(items.map((i) => i.question.chapterId))).toEqual(new Set(["g8-c1"]));
  });

  it("xen kẽ các chương: phần đầu bài không có hai câu liền nhau cùng chương", () => {
    const { items } = buildDailyPlan({
      user: user({ focusChapterId: "g8-c4" }), submissions: [], content: mathContent, nowMs: NOW
    });
    const ids = items.map((i) => i.question.chapterId);
    expect(new Set(ids).size).toBe(4);
    expect(items.filter((i) => i.reason === "review")).toHaveLength(3);
    for (let i = 1; i < 6; i++) expect(ids[i]).not.toBe(ids[i - 1]);
  });

  it("đưa câu sai vào bài, và câu đã sửa chỉ quay lại khi đến hạn 1, 3, 7, 14, 30 ngày", () => {
    const q = byId("q-g8c4-3");
    const plan = (subs: SubmissionRecord[], now: number) =>
      buildDailyPlan({ user: user({ focusChapterId: "g8-c4" }), submissions: subs, content: mathContent, nowMs: now })
        .items.find((i) => i.question.id === q.id);

    let t = NOW;
    const subs = [sub(q, false, t)];
    expect(plan(subs, t + 1000)?.reason).toBe("mistake");
    for (const days of [1, 3, 7, 14, 30, 30]) {
      t += 60000;
      subs.push(sub(q, true, t));
      expect(plan(subs, t + days * DAY - 1000)).toBeUndefined();
      expect(plan(subs, t + days * DAY)?.reason).toBe("mistake");
      expect(buildMistakeNotebook("u1", subs, t + days * DAY).dueNowCount).toBe(1);
      t += days * DAY;
    }
  });

  it("độ khó lên theo kết quả làm bài và không lên nhờ mở gợi ý sâu", () => {
    const at = (d: Difficulty, ok: boolean, hint: 0 | 2 = 0) =>
      ({ difficulty: d, isCorrect: ok, hintTierUsed: hint }) as QuestionAttempt;
    expect(targetDifficulty([])).toBe(1);
    expect(targetDifficulty([at(1, true), at(1, true), at(1, true)])).toBe(2);
    expect(targetDifficulty([at(2, true), at(2, true), at(2, true)])).toBe(3);
    expect(targetDifficulty([at(3, true), at(3, true), at(3, true)])).toBe(4);
    expect(targetDifficulty([at(3, false), at(3, false), at(3, true)])).toBe(1);
    expect(targetDifficulty([at(2, true, 2), at(2, true, 2), at(2, true, 2)])).toBe(1);
  });
});

describe("Chấm điểm và bộ sinh bài", () => {
  it("nhận số viết kiểu Việt Nam mà không nhận nhầm số khác", () => {
    const q = byId("q-g8c1-4"); // 10 000
    for (const s of ["10000", "10.000", "10,000", "10 000"]) expect(gradeQuestion(q, { userAnswerText: s }).isCorrect).toBe(true);
    for (const s of ["1.000", "100.000", "10"]) expect(gradeQuestion(q, { userAnswerText: s }).isCorrect).toBe(false);
    const money = mathContent.quickQuestions("g6-c3").find((x) => x.id === "q-g6c3-5")!;
    expect(gradeQuestion(money, { userAnswerText: "2.040.000 đồng" }).isCorrect).toBe(true);
    const neg = byId("q-g6c2-4");
    expect(gradeQuestion(neg, { userAnswerText: "−13" }).isCorrect).toBe(true);
    const half = byId("q-g6c5-4"); // 8,5
    expect(gradeQuestion(half, { userAnswerText: "8,5" }).isCorrect).toBe(true);
    expect(gradeQuestion(half, { userAnswerText: "85" }).isCorrect).toBe(false);
  });

  it("phương án trắc nghiệm không trùng nhau và không vô lý (độ dài, góc, phần trăm)", () => {
    for (const ch of CURRICULUM_CHAPTERS)
      for (const d of [1, 2, 3, 4] as Difficulty[])
        for (let i = 0; i < 60; i++) {
          const q = generateQuestion(ch.grade, ch.id, d, "mcq");
          expect(new Set(q.options).size).toBe(4);
          const hasUnit = /cm|text\{ m\}|circ|%/.test(q.options!.join(""));
          for (const o of q.options!) {
            const v = Number(o.match(/-?\d+(\.\d+)?/)![0]);
            if (hasUnit) expect(v).toBeGreaterThan(0);
            if (o.includes("%")) expect(v).toBeLessThanOrEqual(100);
          }
        }
  });
});

describe("Số liệu theo ngày, tuần, tháng", () => {
  it("XP tuần và tháng về 0 khi sang kỳ mới, hồ sơ cũ được tính lại từ bài đã nộp, tổng XP giữ nguyên", () => {
    const now = new Date(NOW); // thứ Tư 23/12/2026
    expect(weekKey(now)).toBe("2026-12-21");
    expect(weekKey(new Date(2026, 11, 27))).toBe("2026-12-21");
    expect(monthKey(now)).toBe("2026-12");

    const q = byId("q-g8c1-1");
    const subs = [sub(q, true, NOW), sub(q, true, NOW - 5 * DAY), sub(q, true, NOW - 40 * DAY)];
    const old = rolloverXp(user({ xp: 900, weeklyXp: 900, monthlyXp: 900 }), subs, now);
    expect([old.xp, old.weeklyXp, old.monthlyXp]).toEqual([900, 10, 20]);

    const nextWeek = rolloverXp(old, subs, new Date(2026, 11, 28));
    expect([nextWeek.xp, nextWeek.weeklyXp, nextWeek.monthlyXp]).toEqual([900, 0, 20]);
    expect(rolloverXp(nextWeek, subs, new Date(2027, 0, 1)).monthlyXp).toBe(0);
  });

  it("chuỗi ngày tăng khi học liền ngày, giữ nguyên trong ngày, về 1 khi nghỉ", () => {
    const at = (d: number) => bumpStreak(user(), new Date(2026, 11, d, 8)).streakDays;
    expect([at(23), at(24), at(26)]).toEqual([3, 4, 1]);
  });

  it("phút học hôm nay chỉ tính bài nộp hôm nay", () => {
    const q = byId("q-g8c1-1");
    const subs = [sub(q, true, Date.now(), 300), sub(q, true, Date.now() - 3 * DAY, 6000)];
    const ev = evaluateStudent(user(), subs, 8);
    expect(ev.todayStudyMinutes).toBe(5);
    expect(ev.totalStudyMinutes).toBe(105);
  });

  it("mỗi khối có đủ chương cho bài học hôm nay", () => {
    for (const g of [6, 7, 8, 9] as const) expect(mathContent.chapters(g)).toEqual(getChaptersByGrade(g));
  });
});
