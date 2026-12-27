import { Difficulty, Grade, SubmissionRecord, UserProfile } from "../types";

export type PaperTerm = "gk1" | "ck1" | "gk2" | "ck2" | "hsg1" | "hsg2" | "hsg3" | "nc" | "vao10" | "chuyen";
export type PaperLevel = "basic" | "advanced" | "gifted" | "specialized";

export const PAPER_TERMS: Record<PaperTerm, string> = {
  gk1: "Giữa kỳ 1",
  ck1: "Cuối kỳ 1",
  gk2: "Giữa kỳ 2",
  ck2: "Cuối kỳ 2",
  hsg1: "HSG cấp Trường",
  hsg2: "HSG cấp Quận/Huyện",
  hsg3: "HSG cấp Tỉnh/Thành phố",
  nc: "Khảo sát nâng cao",
  vao10: "Thi thử vào lớp 10 công lập",
  chuyen: "Thi thử vào lớp 10 chuyên"
};

export const PAPER_LEVELS: Record<PaperLevel, string> = {
  basic: "Cơ bản",
  advanced: "Nâng cao",
  gifted: "Chọn lọc HSG",
  specialized: "Chuyên"
};

export interface PaperCriterion {
  id: string;
  label: string;
  points: number;
}

export interface PaperQuestion {
  id: string;
  chapterId: string;
  chapterTitle: string;
  difficulty: Difficulty;
  prompt: string;
  steps: string[];
  answer: string;
  rubric: PaperCriterion[];
  points: number;
}

export interface PaperExam {
  id: string;
  title: string;
  grade: Grade;
  term: PaperTerm;
  school: string;
  level: PaperLevel;
  durationMinutes: number;
  questions: PaperQuestion[];
}

export interface PaperGrade {
  awarded: string[];
  comment: string;
  transcription?: string;
  errorStep?: string;
}

export interface PaperResult {
  examId: string;
  gradingMode: "ai" | "offline";
  provider?: "gemini" | "openai";
  images: string[];
  grades: Record<string, PaperGrade>;
  comment: string;
  exam: PaperExam; // Bản chụp đề tại thời điểm làm, giữ lịch sử khi kho đề thay đổi
}

export interface PaperFilter {
  grade: Grade | "all";
  term: PaperTerm | "all";
  school: string;
  level: PaperLevel | "all";
  search: string;
}

export const MAX_PAPER_PAGES = 8;

export function normalizeSearch(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
}

export function filterPaperExams(exams: PaperExam[], f: PaperFilter): PaperExam[] {
  const q = normalizeSearch(f.search.trim());
  return exams.filter((e) =>
    (f.grade === "all" || e.grade === f.grade) &&
    (f.term === "all" || e.term === f.term) &&
    (f.school === "all" || e.school === f.school) &&
    (f.level === "all" || e.level === f.level) &&
    (!q || normalizeSearch(e.title + " " + e.school + " " + PAPER_TERMS[e.term]).includes(q))
  );
}

export function questionScore(q: PaperQuestion, g?: PaperGrade): number {
  if (!g) return 0;
  const set = new Set(g.awarded);
  return q.rubric.reduce((n, c) => n + (set.has(c.id) ? c.points : 0), 0);
}

export function totalPaperScore(exam: PaperExam, grades: Record<string, PaperGrade>): number {
  return exam.questions.reduce((n, q) => n + questionScore(q, grades[q.id]), 0);
}

export function emptyGrades(exam: PaperExam): Record<string, PaperGrade> {
  return Object.fromEntries(exam.questions.map((q) => [q.id, { awarded: [], comment: "" }]));
}

export function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (from < 0 || to < 0 || from >= list.length || to >= list.length || from === to) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const r = s % 60;
  const p = (n: number) => String(n).padStart(2, "0");
  return (h ? p(h) + ":" : "") + p(m) + ":" + p(r);
}

export function buildPaperSubmission(input: {
  id: string;
  user: UserProfile;
  exam: PaperExam;
  images: string[];
  grades: Record<string, PaperGrade>;
  comment: string;
  gradingMode: "ai" | "offline";
  provider?: "gemini" | "openai";
  startedAt: number;
  durationSeconds: number;
  now?: number;
}): SubmissionRecord {
  const { exam, images, grades } = input;
  if (!images.length) throw new Error("Cần ít nhất một ảnh bài làm.");
  if (images.length > MAX_PAPER_PAGES) throw new Error("Số trang ảnh vượt quá giới hạn.");
  if (images.some((im) => !/^data:image\/(jpeg|png|webp);base64,/.test(im))) throw new Error("Ảnh bài làm không hợp lệ.");
  const now = input.now ?? Date.now();
  const iso = new Date(now).toISOString();
  const clean: Record<string, PaperGrade> = {};
  const attempts = exam.questions.map((q) => {
    const g = grades[q.id] || { awarded: [], comment: "" };
    const awarded = q.rubric.filter((c) => g.awarded.includes(c.id)).map((c) => c.id);
    clean[q.id] = { ...g, awarded };
    const score = questionScore(q, clean[q.id]);
    const missing = q.rubric.filter((c) => !awarded.includes(c.id));
    const feedback = [g.errorStep ? "Lỗi: " + g.errorStep : "", g.comment].filter(Boolean).join(" ");
    return {
      questionId: q.id,
      grade: exam.grade,
      chapterId: q.chapterId,
      chapterTitle: q.chapterTitle,
      difficulty: q.difficulty,
      type: "handwriting" as const,
      prompt: q.prompt,
      userAnswerText: g.transcription?.trim() || "Bài làm trên giấy (" + images.length + " trang ảnh)",
      checkedRubricIds: awarded,
      score,
      maxScore: q.points,
      isCorrect: score === q.points,
      feedback: feedback || (missing.length ? "Còn " + missing.length + " ý chưa đạt theo barem." : "Đạt đủ các ý theo barem."),
      finalAnswerDisplay: q.answer,
      solutionSteps: q.steps,
      ...(score < q.points ? { mistakeNote: feedback || "Các ý cần bổ sung: " + missing.map((m) => m.label).join(" ") } : {}),
      timestamp: iso
    };
  });
  const total = totalPaperScore(exam, clean);
  const max = exam.questions.reduce((n, q) => n + q.points, 0);
  return {
    id: input.id,
    userId: input.user.id,
    mode: "exam",
    title: exam.title,
    grade: exam.grade,
    startedAt: new Date(input.startedAt).toISOString(),
    submittedAt: iso,
    durationSeconds: Math.max(0, Math.round(input.durationSeconds)),
    score10: max ? Math.round((total / max) * 100) / 10 : 0,
    totalPoints: total,
    maxPoints: max,
    correctCount: attempts.filter((a) => a.isCorrect).length,
    totalQuestions: attempts.length,
    xpEarned: Math.round(total * 10),
    attempts,
    paperExam: {
      examId: exam.id,
      gradingMode: input.gradingMode,
      ...(input.provider ? { provider: input.provider } : {}),
      images: [...images],
      grades: clean,
      comment: input.comment,
      exam
    }
  };
}
