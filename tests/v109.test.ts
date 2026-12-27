import { describe, expect, it, vi } from "vitest";
import katex from "katex";
import { PAPER_EXAMS } from "../src/data/paperExams";
import { CURRICULUM_CHAPTERS } from "../src/data/curriculum";
import { mathContent } from "../src/data/mathContent";
import {
  buildPaperSubmission, emptyGrades, filterPaperExams, formatClock, moveItem,
  PAPER_LEVELS, PAPER_TERMS, PaperFilter, questionScore, totalPaperScore
} from "../src/engine/paperExam";
import { gradeWithVision, parseVisionResult } from "../src/engine/visionGrading";
import { buildMistakeNotebook, resolveReviewQuestion } from "../src/engine/mistakes";
import { buildParentReport } from "../src/engine/parentReport";
import { createInitialDb, reviveDatabase } from "../src/services/storage";
import type { Grade } from "../src/types";

const exam = PAPER_EXAMS.find((e) => e.id === "de-g8-gk1")!;
const img1 = "data:image/jpeg;base64,AAAA";
const img2 = "data:image/png;base64,BBBB";
const all: PaperFilter = { grade: "all", term: "all", school: "all", level: "all", search: "" };

function aiResponse(full = false) {
  return {
    comment: "Bài trình bày rõ.",
    questions: exam.questions.map((q, i) => ({
      id: q.id,
      awarded: full || i === 0 ? q.rubric.map((c) => c.id) : [],
      transcription: "Bài làm câu " + (i + 1),
      errorStep: full || i === 0 ? "" : "Chưa trình bày",
      comment: "Cần luyện thêm."
    }))
  };
}

async function makeSub() {
  const db = await createInitialDb();
  const user = db.users[0];
  const grades = emptyGrades(exam);
  grades[exam.questions[0].id] = { awarded: exam.questions[0].rubric.map((c) => c.id), comment: "Tốt" };
  grades[exam.questions[1].id] = { awarded: [exam.questions[1].rubric[0].id], comment: "Sai ở bước sau" };
  const now = new Date(2026, 11, 27, 12).getTime();
  const sub = buildPaperSubmission({
    id: "paper-test", user, exam, images: [img1, img2], grades,
    comment: "Cần ôn thêm", gradingMode: "offline",
    startedAt: now - 600000, durationSeconds: 600, now
  });
  return { db, user, sub, now };
}

describe("v1.0.9 — Kho đề thi", () => {
  it("có ít nhất 20 đề, mã đề và mã câu không trùng", () => {
    expect(PAPER_EXAMS.length).toBeGreaterThanOrEqual(20);
    expect(new Set(PAPER_EXAMS.map((e) => e.id)).size).toBe(PAPER_EXAMS.length);
    const ids = PAPER_EXAMS.flatMap((e) => e.questions.map((q) => q.id));
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("phủ đủ bốn khối lớp và các kỳ kiểm tra, học sinh giỏi, vào lớp 10", () => {
    for (const g of [6, 7, 8, 9] as Grade[]) {
      for (const t of ["gk1", "ck1", "gk2", "ck2", "hsg1", "hsg2", "hsg3"]) {
        expect(PAPER_EXAMS.some((e) => e.grade === g && e.term === t), g + " " + t).toBe(true);
      }
    }
    expect(PAPER_EXAMS.some((e) => e.grade === 9 && e.term === "vao10")).toBe(true);
    expect(PAPER_EXAMS.some((e) => e.grade === 9 && e.term === "chuyen")).toBe(true);
    for (const l of Object.keys(PAPER_LEVELS)) expect(PAPER_EXAMS.some((e) => e.level === l)).toBe(true);
    expect(new Set(PAPER_EXAMS.map((e) => e.school)).size).toBeGreaterThanOrEqual(11);
  });

  it("mỗi đề 10 điểm, có thời gian, lời giải và barem 0,25 hoặc 0,5 điểm", () => {
    for (const e of PAPER_EXAMS) {
      expect(e.durationMinutes).toBeGreaterThan(0);
      expect(PAPER_TERMS[e.term]).toBeTruthy();
      expect(e.questions).toHaveLength(5);
      expect(e.questions.reduce((n, q) => n + q.points, 0)).toBe(10);
      for (const q of e.questions) {
        expect(q.steps).toHaveLength(4);
        expect(q.answer.length).toBeGreaterThan(0);
        expect(q.rubric.reduce((n, c) => n + c.points, 0)).toBe(q.points);
        for (const c of q.rubric) expect([0.25, 0.5]).toContain(c.points);
        const ch = CURRICULUM_CHAPTERS.find((c) => c.id === q.chapterId);
        expect(ch?.grade, q.id).toBe(e.grade);
      }
    }
  });

  it("mọi công thức hiển thị được bằng KaTeX", () => {
    for (const e of PAPER_EXAMS) for (const q of e.questions) {
      for (const text of [q.prompt, q.answer, ...q.steps, ...q.rubric.map((c) => c.label)]) {
        const parts = text.split("$");
        expect(parts.length % 2, q.id + ": " + text).toBe(1);
        for (let i = 1; i < parts.length; i += 2) {
          expect(() => katex.renderToString(parts[i], { throwOnError: true, strict: false }), q.id).not.toThrow();
        }
      }
    }
  });

  it("kết hợp các bộ lọc và tìm kiếm không dấu", () => {
    const e = PAPER_EXAMS[0];
    const r = filterPaperExams(PAPER_EXAMS, { grade: e.grade, term: e.term, school: e.school, level: e.level, search: "" });
    expect(r.map((x) => x.id)).toContain(e.id);
    for (const x of r) {
      expect(x.grade).toBe(e.grade);
      expect(x.term).toBe(e.term);
      expect(x.school).toBe(e.school);
      expect(x.level).toBe(e.level);
    }
    const found = filterPaperExams(PAPER_EXAMS, { ...all, search: "cau giay" });
    expect(found.length).toBeGreaterThan(0);
    expect(found.every((x) => x.school.includes("Cầu Giấy"))).toBe(true);
    expect(filterPaperExams(PAPER_EXAMS, { ...all, grade: 6, term: "chuyen" })).toHaveLength(0);
    expect(filterPaperExams(PAPER_EXAMS, all)).toHaveLength(PAPER_EXAMS.length);
  });
});

describe("v1.0.9 — Chấm bài trên giấy", () => {
  it("cộng điểm theo ý, không tính trùng hoặc tính ý không tồn tại", () => {
    const q = exam.questions[0];
    expect(questionScore(q)).toBe(0);
    expect(questionScore(q, { awarded: [q.rubric[0].id, q.rubric[0].id, "unknown"], comment: "" })).toBe(q.rubric[0].points);
    const full = Object.fromEntries(exam.questions.map((x) => [x.id, { awarded: x.rubric.map((c) => c.id), comment: "" }]));
    expect(totalPaperScore(exam, full)).toBe(10);
  });

  it("sắp xếp trang và hiển thị đồng hồ", () => {
    const a = [1, 2, 3];
    expect(moveItem(a, 0, 2)).toEqual([2, 3, 1]);
    expect(moveItem(a, 0, -1)).toBe(a);
    expect(a).toEqual([1, 2, 3]);
    expect(formatClock(65)).toBe("01:05");
    expect(formatClock(5400)).toBe("01:30:00");
    expect(formatClock(-3)).toBe("00:00");
  });

  it("lưu đủ ảnh, điểm và nhận xét, đọc lại được dữ liệu", async () => {
    const { db, sub } = await makeSub();
    const expected = exam.questions[0].points + exam.questions[1].rubric[0].points;
    expect(sub.mode).toBe("exam");
    expect(sub.score10).toBe(expected);
    expect(sub.correctCount).toBe(1);
    expect(sub.paperExam?.images).toEqual([img1, img2]);
    expect(sub.paperExam?.comment).toBe("Cần ôn thêm");
    const restored = reviveDatabase(JSON.stringify({ ...db, submissions: [sub, ...db.submissions] }));
    expect(restored?.submissions[0]).toEqual(sub);
  });

  it("từ chối bài không có ảnh, quá nhiều ảnh hoặc ảnh không hợp lệ", async () => {
    const { user } = await makeSub();
    const base = { id: "x", user, exam, grades: emptyGrades(exam), comment: "", gradingMode: "offline" as const, startedAt: 0, durationSeconds: 0 };
    expect(() => buildPaperSubmission({ ...base, images: [] })).toThrow();
    expect(() => buildPaperSubmission({ ...base, images: Array(9).fill(img1) })).toThrow();
    expect(() => buildPaperSubmission({ ...base, images: ["https://example.com/a.png"] })).toThrow();
  });

  it("đưa câu chưa đạt vào sổ tay và ôn lại đúng câu gốc", async () => {
    const { user, sub } = await makeSub();
    const nb = buildMistakeNotebook(user.id, [sub]);
    expect(nb.activeMistakes).toHaveLength(4);
    for (const m of nb.activeMistakes) {
      const q = resolveReviewQuestion(m);
      expect(q.prompt).toBe(exam.questions.find((x) => x.id === m.questionId)!.prompt);
      expect(q.rubric?.length).toBeGreaterThan(0);
      expect(mathContent.questionForMistake(m)).toBeNull();
    }
  });

  it("đưa bài thi trên giấy vào báo cáo phụ huynh", async () => {
    const { user, sub, now } = await makeSub();
    const r = buildParentReport(user, [sub], "week", 0, new Date(now));
    expect(r.submissions.map((s) => s.id)).toEqual([sub.id]);
    expect(r.summary.exams).toBe(1);
    expect(r.submissions[0].paperExam?.images).toHaveLength(2);
    expect(r.incorrectItems).toHaveLength(4);
  });
});

describe("v1.0.9 — AI chấm ảnh", () => {
  it("gửi ảnh, đề bài và barem tới Gemini", async () => {
    const fetcher = vi.fn(async () => new Response(JSON.stringify({
      candidates: [{ content: { parts: [{ text: JSON.stringify(aiResponse()) }] } }]
    }), { status: 200 }));
    const r = await gradeWithVision({ provider: "gemini", exam, images: [img1, img2] }, "test-key", "gemini-flash-latest", fetcher as unknown as typeof fetch);
    expect(fetcher).toHaveBeenCalledTimes(1);
    const [url, init] = fetcher.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toContain("generativelanguage.googleapis.com");
    expect(url).not.toContain("test-key");
    const body = JSON.parse(String(init.body));
    expect(body.contents[0].parts).toHaveLength(3);
    expect(body.contents[0].parts[0].text).toContain(exam.questions[0].rubric[0].id);
    expect(totalPaperScore(exam, r.grades)).toBe(exam.questions[0].points);
    expect(r.grades[exam.questions[1].id].errorStep).toBe("Chưa trình bày");
  });

  it("gửi ảnh tới OpenAI và đọc kết quả", async () => {
    const fetcher = vi.fn(async () => new Response(JSON.stringify({
      choices: [{ message: { content: JSON.stringify(aiResponse(true)) } }]
    }), { status: 200 }));
    const r = await gradeWithVision({ provider: "openai", exam, images: [img1] }, "test-key", "gpt-4.1-mini", fetcher as unknown as typeof fetch);
    const [url, init] = fetcher.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.openai.com/v1/chat/completions");
    expect((init.headers as Record<string, string>).Authorization).toBe("Bearer test-key");
    expect(JSON.parse(String(init.body)).messages[0].content[1].image_url.url).toBe(img1);
    expect(totalPaperScore(exam, r.grades)).toBe(10);
  });

  it("không gửi yêu cầu khi thiếu API Key", async () => {
    const fetcher = vi.fn();
    await expect(gradeWithVision({ provider: "gemini", exam, images: [img1] }, "", "gemini-flash-latest", fetcher as unknown as typeof fetch)).rejects.toThrow("API Key");
    expect(fetcher).not.toHaveBeenCalled();
  });

  it("báo lỗi dễ hiểu khi dịch vụ AI từ chối hoặc mất mạng", async () => {
    const denied = vi.fn(async () => new Response("{}", { status: 401 }));
    await expect(gradeWithVision({ provider: "openai", exam, images: [img1] }, "k", "gpt-4.1-mini", denied as unknown as typeof fetch)).rejects.toThrow("API Key không hợp lệ");
    const offline = vi.fn(async () => { throw new Error("network"); });
    await expect(gradeWithVision({ provider: "openai", exam, images: [img1] }, "k", "gpt-4.1-mini", offline as unknown as typeof fetch)).rejects.toThrow("chấm ngoại tuyến");
  });

  it("từ chối kết quả AI thiếu câu hoặc cho điểm ý không có trong barem", () => {
    expect(() => parseVisionResult("không phải json", exam)).toThrow();
    const missing = aiResponse();
    missing.questions.pop();
    expect(() => parseVisionResult(JSON.stringify(missing), exam)).toThrow();
    const wrong = aiResponse();
    wrong.questions[0].awarded = ["unknown"];
    expect(() => parseVisionResult(JSON.stringify(wrong), exam)).toThrow();
    expect(parseVisionResult("\u0060\u0060\u0060json\n" + JSON.stringify(aiResponse()) + "\n\u0060\u0060\u0060", exam).comment).toBe("Bài trình bày rõ.");
  });
});
