import { describe, expect, it } from "vitest";
import {
  circleInfo, distance, fmt, intersectLines, intersectParabolaLine,
  linearExpr, pythagoras, rectangleInfo, triangleInfo
} from "../src/engine/mathLab";
import { buildParentReport, formatDuration, getPeriod } from "../src/engine/parentReport";
import { createInitialDb, reviveDatabase } from "../src/services/storage";
import { CURRICULUM_CHAPTERS } from "../src/data/curriculum";
import { LAB_TOPICS, labForChapter } from "../src/pages/MathLabPage";
import { QuestionAttempt, SubmissionRecord, UserProfile } from "../src/types";

describe("v1.0.8 — Phòng thí nghiệm", () => {
  it("định dạng số theo kiểu Việt Nam", () => {
    expect(fmt(2.5)).toBe("2,5");
    expect(fmt(-0)).toBe("0");
    expect(fmt(-0.00001)).toBe("0");
    expect(fmt(3)).toBe("3");
  });

  it("tính chu vi, diện tích hình chữ nhật và nhận biết hình vuông", () => {
    expect(rectangleInfo(8, 5)).toEqual({ perimeter: 26, area: 40, isSquare: false });
    expect(rectangleInfo(4, 4)).toEqual({ perimeter: 16, area: 16, isSquare: true });
  });

  it("tam giác đều có ba góc 60 độ, tổng góc 180 độ", () => {
    const t = triangleInfo({ x: 0, y: Math.sqrt(3) }, { x: -1, y: 0 }, { x: 1, y: 0 });
    expect(t.classification).toBe("Tam giác đều");
    expect(t.angleA).toBeCloseTo(60);
    expect(t.angleB).toBeCloseTo(60);
    expect(t.angleC).toBeCloseTo(60);
    expect(t.area).toBeCloseTo(Math.sqrt(3));
    expect(t.perimeter).toBeCloseTo(6);
  });

  it("phân loại tam giác vuông, vuông cân, tù và trường hợp suy biến", () => {
    const a = { x: 0, y: 0 };
    expect(triangleInfo(a, { x: 3, y: 0 }, { x: 0, y: 4 }).classification).toBe("Tam giác vuông");
    expect(triangleInfo(a, { x: 3, y: 0 }, { x: 0, y: 3 }).classification).toBe("Tam giác vuông cân");
    const obtuse = triangleInfo(a, { x: 3, y: 0 }, { x: -2, y: 1 });
    expect(obtuse.angleA).toBeGreaterThan(90);
    expect(obtuse.angleA + obtuse.angleB + obtuse.angleC).toBeCloseTo(180);
    expect(triangleInfo(a, { x: 1, y: 0 }, { x: 2, y: 0 }).valid).toBe(false);
    expect(triangleInfo(a, { x: 3, y: 0 }, { x: 0, y: 3 }).centroid).toEqual({ x: 1, y: 1 });
  });

  it("kiểm chứng Pythagore, đường cao và tỉ số lượng giác", () => {
    const p = pythagoras(3, 4);
    expect(p.bc).toBe(5);
    expect(p.bh).toBeCloseTo(1.8);
    expect(p.ch).toBeCloseTo(3.2);
    expect(p.ah).toBeCloseTo(2.4);
    expect(p.sinB).toBeCloseTo(0.8);
    expect(p.cosB).toBeCloseTo(0.6);
    expect(p.tanB).toBeCloseTo(4 / 3);
    for (let a = 1; a <= 6; a += 0.5) {
      for (let b = 1; b <= 6; b += 0.5) {
        const q = pythagoras(a, b);
        expect(q.ah ** 2).toBeCloseTo(q.bh * q.ch);
        expect(q.angleB + q.angleC).toBeCloseTo(90);
      }
    }
  });

  it("tính đường tròn, dây cung và tiếp tuyến", () => {
    const c = circleInfo(3, 180, 5);
    expect(c.circumference).toBeCloseTo(6 * Math.PI);
    expect(c.area).toBeCloseTo(9 * Math.PI);
    expect(c.chordLength).toBeCloseTo(6);
    expect(c.arcLength).toBeCloseTo(3 * Math.PI);
    expect(c.tangentLength).toBeCloseTo(4);
    expect(circleInfo(3, 60, 2).position).toBe("secant");
    expect(circleInfo(3, 60, 2).chordLength).toBeCloseTo(3);
    expect(circleInfo(3, 60, 2).tangentLength).toBeNull();
    expect(circleInfo(3, 60, 3).position).toBe("tangent");
    expect(circleInfo(3, 300, 5).chordLength).toBeCloseTo(circleInfo(3, 60, 5).chordLength);
  });

  it("viết đúng biểu thức hàm số bậc nhất", () => {
    expect(linearExpr(1, 0)).toBe("x");
    expect(linearExpr(-1, 2)).toBe("-x + 2");
    expect(linearExpr(0, 0)).toBe("0");
    expect(linearExpr(0, -3)).toBe("-3");
    expect(linearExpr(2, -1)).toBe("2x - 1");
    expect(linearExpr(0.5, 1)).toBe("0{,}5x + 1");
  });

  it("xác định hai đường thẳng cắt nhau, song song hoặc trùng nhau", () => {
    expect(intersectLines(1, 1, -1, 3)).toEqual({ kind: "one", x: 1, y: 2 });
    expect(intersectLines(2, 1, 2, 3)).toEqual({ kind: "parallel" });
    expect(intersectLines(2, 1, 2, 1)).toEqual({ kind: "coincident" });
    expect(intersectLines(0, 2, 1, 0)).toEqual({ kind: "one", x: 2, y: 2 });
  });

  it("tìm giao điểm parabol và đường thẳng trong mọi trường hợp", () => {
    expect(intersectParabolaLine(0.5, 0, 2).points).toEqual([{ x: -2, y: 2 }, { x: 2, y: 2 }]);
    expect(intersectParabolaLine(1, 0, 0).points).toEqual([{ x: 0, y: 0 }]);
    expect(intersectParabolaLine(1, 0, -1).points).toEqual([]);
    const r = intersectParabolaLine(-1, 1, -2);
    expect(r.points).toHaveLength(2);
    expect(r.points[0].x).toBeLessThan(r.points[1].x);
    for (const p of r.points) {
      expect(-p.x * p.x).toBeCloseTo(p.x - 2);
    }
    expect(distance({ x: 0, y: 0 }, { x: 3, y: 4 })).toBe(5);
  });

  it("liên kết đủ bốn lớp với các chương có thật", () => {
    expect(new Set(LAB_TOPICS.map((t) => t.grade))).toEqual(new Set([6, 7, 8, 9]));
    for (const t of LAB_TOPICS) {
      const ch = CURRICULUM_CHAPTERS.find((c) => c.id === t.chapterId);
      expect(ch?.grade).toBe(t.grade);
      expect(labForChapter(t.chapterId)).toBe(t.id);
    }
    expect(labForChapter("g9-c1")).toBe("linear");
    expect(labForChapter("g6-c1")).toBeUndefined();
  });
});

const user = { id: "u1", fullName: "Học sinh", grade: 8, dailyGoalMinutes: 20, completedChapterIds: [] } as unknown as UserProfile;

function sub(id: string, date: Date, results: boolean[], chapterId = "g8-c1", userId = "u1"): SubmissionRecord {
  const attempts = results.map((ok, i) => ({
    questionId: id + "-" + i, grade: 8, chapterId, chapterTitle: "Chương " + chapterId,
    difficulty: 1, type: "short_answer", prompt: "1 + 1", score: ok ? 1 : 0, maxScore: 1,
    isCorrect: ok, feedback: "", finalAnswerDisplay: "2", solutionSteps: [], timestamp: date.toISOString()
  })) as QuestionAttempt[];
  const correct = results.filter(Boolean).length;
  return {
    id, userId, mode: "practice", title: id, grade: 8,
    startedAt: date.toISOString(), submittedAt: date.toISOString(),
    durationSeconds: 600, score10: results.length ? (correct / results.length) * 10 : 0,
    totalPoints: correct, maxPoints: results.length, correctCount: correct,
    totalQuestions: results.length, xpEarned: correct * 10, attempts
  };
}

describe("v1.0.8 — Báo cáo phụ huynh", () => {
  const now = new Date(2026, 11, 27, 12, 0, 0); // Chủ nhật

  it("tuần bắt đầu thứ Hai và kết thúc Chủ nhật, kể cả khi chuyển năm", () => {
    expect(getPeriod("week", 0, now).label).toBe("21/12/2026 – 27/12/2026");
    expect(getPeriod("week", 0, new Date(2027, 0, 1)).label).toBe("28/12/2026 – 03/01/2027");
    expect(getPeriod("week", -1, now).label).toBe("14/12/2026 – 20/12/2026");
  });

  it("xử lý tháng 2 năm nhuận và chuyển tháng", () => {
    expect(getPeriod("month", 0, new Date(2028, 1, 10)).label).toBe("01/02/2028 – 29/02/2028");
    expect(getPeriod("month", -1, new Date(2027, 0, 10)).label).toBe("01/12/2026 – 31/12/2026");
    expect(buildParentReport(user, [], "month", 0, new Date(2028, 1, 10)).days).toHaveLength(29);
  });

  it("chỉ lấy dữ liệu đúng học sinh và đúng ranh giới thời gian", () => {
    const data = [
      sub("before", new Date(2026, 11, 20, 23, 59, 59), [true]),
      sub("start", new Date(2026, 11, 21, 0, 0, 0), [true]),
      sub("end", new Date(2026, 11, 27, 23, 59, 59), [false]),
      sub("after", new Date(2026, 11, 28, 0, 0, 0), [true]),
      sub("other", new Date(2026, 11, 23, 10), [true], "g8-c1", "u2"),
      { ...sub("invalid", now, [true]), submittedAt: "không hợp lệ" }
    ];
    const r = buildParentReport(user, data, "week", 0, now);
    expect(r.submissions.map((s) => s.id)).toEqual(["end", "start"]);
    expect(r.previous.submissions).toBe(1);
    expect(r.days[0].submissions).toBe(1);
    expect(r.days[6].submissions).toBe(1);
    expect(buildParentReport(user, data, "week", -1, now).submissions.map((s) => s.id)).toEqual(["before"]);
  });

  it("tổng số liệu khớp chi tiết và nhận diện chương mạnh, chương yếu", () => {
    const exam = sub("b", new Date(2026, 11, 27, 8), [false, false, true], "g8-c3");
    exam.mode = "exam";
    const data = [
      sub("a", new Date(2026, 11, 27, 7), [true, true, true, true]),
      exam,
      sub("c", new Date(2026, 11, 25, 7), [false], "g8-c4"),
      sub("p", new Date(2026, 11, 16, 7), [true, false], "g8-c1")
    ];
    const snapshot = JSON.stringify(data);
    const r = buildParentReport(user, data, "week", 0, now);
    expect(r.summary).toMatchObject({
      submissions: 3, practice: 2, exams: 1, questions: 8, correct: 5, incorrect: 3,
      accuracy: 63, activeDays: 2, goalDays: 1, seconds: 1800, xp: 50, averageScore10: 6.3
    });
    expect(r.days.reduce((n, d) => n + d.questions, 0)).toBe(r.summary.questions);
    expect(r.days.reduce((n, d) => n + d.seconds, 0)).toBe(r.summary.seconds);
    expect(r.chapters.reduce((n, c) => n + c.questions, 0)).toBe(r.summary.questions);
    expect(r.chapters.reduce((n, c) => n + c.correct, 0)).toBe(r.summary.correct);
    expect(r.incorrectItems).toHaveLength(3);
    expect(r.strengths.map((c) => c.chapterId)).toEqual(["g8-c1"]);
    expect(r.weaknesses.map((c) => c.chapterId)).toEqual(["g8-c3"]);
    expect(r.chapters.find((c) => c.chapterId === "g8-c4")?.status).toBe("insufficient");
    expect(r.chapters.find((c) => c.chapterId === "g8-c1")?.previousAccuracy).toBe(50);
    expect(JSON.stringify(data)).toBe(snapshot);
  });

  it("kỳ không có dữ liệu không bịa số liệu", () => {
    const r = buildParentReport(user, [], "month", 0, now);
    expect(r.summary.submissions).toBe(0);
    expect(r.summary.accuracy).toBeNull();
    expect(r.summary.averageScore10).toBeNull();
    expect(r.chapters).toEqual([]);
    expect(r.headline).toContain("Chưa có bài nộp");
    expect(r.days.filter((d) => d.future)).toHaveLength(4);
    expect(formatDuration(0)).toBe("0 giây");
    expect(formatDuration(3661)).toBe("1 giờ 1 phút 1 giây");
  });

  it("đọc được dữ liệu của bản cũ", async () => {
    const db = await createInitialDb();
    const restored = reviveDatabase(JSON.stringify(db));
    expect(restored).not.toBeNull();
    const u = restored!.users[0];
    const r = buildParentReport(u, restored!.submissions, "month", 0, new Date(restored!.submissions[0].submittedAt));
    expect(r.summary.questions).toBeGreaterThan(0);
    expect(r.items.length).toBe(r.summary.questions);
  });
});
