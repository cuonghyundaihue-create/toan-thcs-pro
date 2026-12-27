import { Grade, QuestionAttempt, SubmissionRecord, UserProfile } from "../types";

// Phần báo cáo dùng chung, chỉ đọc dữ liệu học đã lưu.
export type ReportPeriod = "week" | "month";
export type ChapterStatus = "strong" | "weak" | "developing" | "insufficient";

export interface PeriodRange {
  start: Date;
  end: Date;
  lastDay: Date;
  label: string;
}

const pad = (n: number) => String(n).padStart(2, "0");
export const localDay = (d: Date) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
export const formatDay = (d: Date) => pad(d.getDate()) + "/" + pad(d.getMonth() + 1) + "/" + d.getFullYear();

export function getPeriod(period: ReportPeriod, offset: number, now: Date): PeriodRange {
  let start: Date;
  let end: Date;
  if (period === "week") {
    const diff = (now.getDay() + 6) % 7;
    start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - diff + offset * 7);
    end = new Date(start.getFullYear(), start.getMonth(), start.getDate() + 7);
  } else {
    start = new Date(now.getFullYear(), now.getMonth() + offset, 1);
    end = new Date(now.getFullYear(), now.getMonth() + offset + 1, 1);
  }
  const lastDay = new Date(end.getFullYear(), end.getMonth(), end.getDate() - 1);
  return { start, end, lastDay, label: formatDay(start) + " – " + formatDay(lastDay) };
}

export interface ReportSummary {
  submissions: number;
  practice: number;
  exams: number;
  questions: number;
  correct: number;
  incorrect: number;
  accuracy: number | null;
  averageScore10: number | null;
  points: number;
  maxPoints: number;
  seconds: number;
  activeDays: number;
  xp: number;
  goalDays: number;
}

export interface ReportDay {
  key: string;
  label: string;
  weekday: string;
  seconds: number;
  submissions: number;
  questions: number;
  correct: number;
  xp: number;
  future: boolean;
}

export interface ReportChapter {
  chapterId: string;
  chapterTitle: string;
  grade: Grade;
  questions: number;
  correct: number;
  incorrect: number;
  accuracy: number;
  points: number;
  maxPoints: number;
  status: ChapterStatus;
  previousAccuracy: number | null;
}

export interface ReportItem {
  submissionId: string;
  submittedAt: string;
  attempt: QuestionAttempt;
}

const safe = (n: number | undefined) => (typeof n === "number" && Number.isFinite(n) ? n : 0);

function summarize(subs: SubmissionRecord[], goalMinutes: number): ReportSummary {
  const daySeconds = new Map<string, number>();
  let questions = 0, correct = 0, points = 0, maxPoints = 0, seconds = 0, xp = 0, exams = 0;
  for (const s of subs) {
    const attempts = s.attempts || [];
    questions += attempts.length;
    for (const a of attempts) {
      if (a.isCorrect) correct++;
      points += safe(a.score);
      maxPoints += safe(a.maxScore);
    }
    seconds += safe(s.durationSeconds);
    xp += safe(s.xpEarned);
    if (s.mode === "exam") exams++;
    const key = localDay(new Date(s.submittedAt));
    daySeconds.set(key, (daySeconds.get(key) || 0) + safe(s.durationSeconds));
  }
  return {
    submissions: subs.length,
    practice: subs.length - exams,
    exams,
    questions,
    correct,
    incorrect: questions - correct,
    accuracy: questions ? Math.round((correct / questions) * 100) : null,
    averageScore10: maxPoints > 0 ? Math.round((points / maxPoints) * 100) / 10 : null,
    points,
    maxPoints,
    seconds,
    activeDays: daySeconds.size,
    xp,
    goalDays: goalMinutes > 0 ? [...daySeconds.values()].filter((v) => v >= goalMinutes * 60).length : 0
  };
}

export function buildParentReport(
  user: UserProfile,
  submissions: SubmissionRecord[],
  period: ReportPeriod,
  offset: number,
  now: Date = new Date()
) {
  const range = getPeriod(period, offset, now);
  const previousRange = getPeriod(period, offset - 1, now);
  const pick = (r: PeriodRange) =>
    submissions
      .filter((s) => {
        if (s.userId !== user.id) return false;
        const t = new Date(s.submittedAt).getTime();
        return Number.isFinite(t) && t >= r.start.getTime() && t < r.end.getTime();
      })
      .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());

  const current = pick(range);
  const previousSubs = pick(previousRange);
  const summary = summarize(current, user.dailyGoalMinutes);
  const previous = summarize(previousSubs, user.dailyGoalMinutes);

  const weekdays = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  const days: ReportDay[] = [];
  for (let d = new Date(range.start); d < range.end; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) {
    const key = localDay(d);
    const list = current.filter((s) => localDay(new Date(s.submittedAt)) === key);
    const sum = summarize(list, user.dailyGoalMinutes);
    days.push({
      key,
      label: pad(d.getDate()) + "/" + pad(d.getMonth() + 1),
      weekday: weekdays[d.getDay()],
      seconds: sum.seconds,
      submissions: sum.submissions,
      questions: sum.questions,
      correct: sum.correct,
      xp: sum.xp,
      future: d.getTime() > now.getTime()
    });
  }

  const map = new Map<string, ReportChapter>();
  const items: ReportItem[] = [];
  for (const s of current) {
    for (const a of s.attempts || []) {
      items.push({ submissionId: s.id, submittedAt: s.submittedAt, attempt: a });
      let c = map.get(a.chapterId);
      if (!c) {
        c = {
          chapterId: a.chapterId, chapterTitle: a.chapterTitle, grade: a.grade,
          questions: 0, correct: 0, incorrect: 0, accuracy: 0,
          points: 0, maxPoints: 0, status: "insufficient", previousAccuracy: null
        };
        map.set(a.chapterId, c);
      }
      c.questions++;
      if (a.isCorrect) c.correct++;
      c.points += safe(a.score);
      c.maxPoints += safe(a.maxScore);
    }
  }
  const prevMap = new Map<string, { q: number; c: number }>();
  for (const s of previousSubs) {
    for (const a of s.attempts || []) {
      const p = prevMap.get(a.chapterId) || { q: 0, c: 0 };
      p.q++;
      if (a.isCorrect) p.c++;
      prevMap.set(a.chapterId, p);
    }
  }
  const chapters = [...map.values()];
  for (const c of chapters) {
    c.incorrect = c.questions - c.correct;
    c.accuracy = Math.round((c.correct / c.questions) * 100);
    const ratio = c.correct / c.questions;
    c.status = c.questions < 3 ? "insufficient" : ratio >= 0.8 ? "strong" : ratio < 0.6 ? "weak" : "developing";
    const p = prevMap.get(c.chapterId);
    c.previousAccuracy = p ? Math.round((p.c / p.q) * 100) : null;
  }
  chapters.sort((a, b) => b.questions - a.questions || a.chapterId.localeCompare(b.chapterId));
  const strengths = chapters.filter((c) => c.status === "strong")
    .sort((a, b) => b.correct / b.questions - a.correct / a.questions || b.questions - a.questions).slice(0, 3);
  const weaknesses = chapters.filter((c) => c.status === "weak")
    .sort((a, b) => a.correct / a.questions - b.correct / b.questions || b.questions - a.questions).slice(0, 3);
  const incorrectItems = items.filter((i) => !i.attempt.isCorrect);

  const name = period === "week" ? "tuần" : "tháng";
  let headline: string;
  const recommendations: string[] = [];
  if (summary.submissions === 0) {
    headline = "Chưa có bài nộp trong " + name + " " + range.label + ".";
    recommendations.push("Phụ huynh có thể cùng học sinh chọn một bài học ngắn và hẹn thời gian học phù hợp.");
  } else {
    headline = "Trong " + name + " " + range.label + ", học sinh đã nộp " + summary.submissions +
      " bài vào " + summary.activeDays + " ngày, làm đúng " + summary.correct + "/" + summary.questions + " câu" +
      (summary.accuracy === null ? "." : " (" + summary.accuracy + "%).");
    for (const w of weaknesses) {
      recommendations.push("Ôn lại chương “" + w.chapterTitle + "” (lớp " + w.grade + "): " +
        w.correct + "/" + w.questions + " câu đúng. Nên đọc lại lý thuyết và xem lời giải các câu chưa đúng.");
    }
    if (incorrectItems.length > 0) {
      recommendations.push("Dành thời gian làm lại các câu chưa đúng trong Sổ tay câu sai.");
    }
    if (strengths.length > 0) {
      recommendations.push("Ghi nhận kết quả tốt ở chương “" + strengths[0].chapterTitle + "” (lớp " +
        strengths[0].grade + ") và khuyến khích học sinh thử thêm bài ở mức cao hơn.");
    }
    if (summary.goalDays < summary.activeDays && user.dailyGoalMinutes > 0) {
      recommendations.push("Có " + summary.goalDays + " ngày đạt mục tiêu " + user.dailyGoalMinutes +
        " phút. Phụ huynh có thể nhắc học sinh duy trì thời lượng học phù hợp.");
    }
    if (recommendations.length === 0) {
      recommendations.push("Tiếp tục làm thêm bài ở nhiều chương để có thêm dữ liệu đánh giá.");
    }
  }

  return {
    period, offset, range, previousRange,
    submissions: current, days, summary, previous,
    chapters, strengths, weaknesses, items, incorrectItems,
    headline, recommendations: recommendations.slice(0, 5)
  };
}

export type ParentReport = ReturnType<typeof buildParentReport>;

export function formatDuration(seconds: number): string {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return s + " giây";
  const minutes = Math.floor(s / 60);
  const rest = s % 60;
  if (minutes < 60) return minutes + " phút" + (rest ? " " + rest + " giây" : "");
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return h + " giờ" + (m ? " " + m + " phút" : "") + (rest ? " " + rest + " giây" : "");
}
