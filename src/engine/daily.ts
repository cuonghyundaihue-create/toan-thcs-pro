/**
 * Bộ máy "Bài học hôm nay". Không chứa kiến thức riêng của môn Toán: mọi nội dung
 * (chương, câu hỏi, bộ sinh bài) đi qua `ContentSource`, để sau này môn khác dùng lại được.
 */
import { Difficulty, Grade, MistakeItem, Question, QuestionAttempt, QuestionType, SubmissionRecord, UserProfile } from "../types";
import { buildMistakeNotebook } from "./mistakes";

export interface SessionChapter {
  id: string;
  grade: Grade;
  order: number;
  title: string;
}

export interface ContentSource {
  /** Các chương của một khối, theo thứ tự học. */
  chapters(grade: Grade): SessionChapter[];
  /** Câu biên soạn sẵn trả lời nhanh được (trắc nghiệm hoặc điền đáp số). */
  quickQuestions(chapterId: string): Question[];
  /** Sinh một câu mới có độ khó thật sự gần với `difficulty` nhất. */
  generate(grade: Grade, chapterId: string, difficulty: Difficulty, type?: QuestionType): Question;
  /** Câu dùng để ôn lại một câu sai; null nếu câu đó cần trình bày dài. */
  questionForMistake(item: MistakeItem): Question | null;
}

export type DailyReason = "mistake" | "gap" | "review" | "focus" | "retry" | "placement";

export interface DailyItem {
  question: Question;
  reason: DailyReason;
}

export const DAILY_SIZE = 8;
const MAX_MISTAKES = 3;
const MAX_REVIEW = 3;
const MAX_GAPS = 2;
const DAY_MS = 86400000;

type Rng = () => number;

function attemptsOf(userId: string, submissions: SubmissionRecord[]): QuestionAttempt[] {
  return submissions
    .filter((s) => s.userId === userId)
    .flatMap((s) => s.attempts)
    .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
}

/** Câu làm đúng nhờ mở gợi ý từ tầng 2 trở lên chưa được tính là tự làm được. */
function solvedAlone(a: QuestionAttempt): boolean {
  return a.isCorrect && (a.hintTierUsed ?? 0) <= 1;
}

/** Mức độ vừa sức cho một chương, dựa trên tối đa 6 câu gần nhất. */
export function targetDifficulty(chapterAttempts: QuestionAttempt[]): Difficulty {
  const recent = chapterAttempts.slice(-6);
  if (recent.length < 2) return 1;
  const rate = recent.filter(solvedAlone).length / recent.length;
  if (rate < 0.5) return 1;
  if (rate < 0.8) return 2;
  const avgLevel = recent.reduce((s, a) => s + a.difficulty, 0) / recent.length;
  return avgLevel >= 2.5 ? 4 : avgLevel >= 1.5 ? 3 : 2;
}

/** Chương trọng tâm: học sinh tự chọn, nếu không thì chương đầu tiên chưa vững. */
export function pickFocusChapter(
  user: UserProfile,
  attempts: QuestionAttempt[],
  chapters: SessionChapter[]
): SessionChapter {
  const chosen = chapters.find((c) => c.id === user.focusChapterId);
  if (chosen) return chosen;
  const notSolid = chapters.find((c) => {
    const list = attempts.filter((a) => a.chapterId === c.id).slice(-8);
    return list.length < 4 || list.filter(solvedAlone).length / list.length < 0.75;
  });
  return notSolid || chapters[chapters.length - 1];
}

/** Chương nền còn hổng theo bài kiểm tra đầu vào; coi là đã bù xong khi tự làm đúng ít nhất 5 trong 6 câu gần nhất. */
export function openGaps(user: UserProfile, attempts: QuestionAttempt[], content: ContentSource): SessionChapter[] {
  const all = ([6, 7, 8, 9] as Grade[]).flatMap((g) => content.chapters(g));
  return (user.gapChapterIds || [])
    .map((id) => all.find((c) => c.id === id))
    .filter((c): c is SessionChapter => {
      if (!c) return false;
      const recent = attempts.filter((a) => a.chapterId === c.id).slice(-6);
      return recent.length < 6 || recent.filter(solvedAlone).length < 5;
    });
}

/** Đổi chỗ các phương án để học sinh nhớ cách giải chứ không nhớ vị trí đáp án. */
export function shuffleOptions(q: Question, rng: Rng = Math.random): Question {
  if (q.type !== "mcq" || !q.options || q.correctOptionIndex === undefined) return q;
  const order = q.options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return {
    ...q,
    options: order.map((i) => q.options![i]),
    correctOptionIndex: order.indexOf(q.correctOptionIndex)
  };
}

/** Xen kẽ: hạn chế tối đa hai câu liền nhau cùng một chương. */
function interleave(items: DailyItem[]): DailyItem[] {
  const groups = new Map<string, DailyItem[]>();
  for (const it of items) {
    const list = groups.get(it.question.chapterId) || [];
    list.push(it);
    groups.set(it.question.chapterId, list);
  }
  for (const list of groups.values()) list.sort((a, b) => a.question.difficulty - b.question.difficulty);
  const out: DailyItem[] = [];
  while (out.length < items.length) {
    const prev = out[out.length - 1]?.question.chapterId;
    const left = [...groups.entries()].filter(([, l]) => l.length > 0);
    const pool = left.length > 1 ? left.filter(([id]) => id !== prev) : left;
    pool.sort((a, b) => b[1].length - a[1].length);
    out.push(pool[0][1].shift()!);
  }
  return out;
}

export function buildDailyPlan(params: {
  user: UserProfile;
  submissions: SubmissionRecord[];
  content: ContentSource;
  nowMs?: number;
  rng?: Rng;
}): { items: DailyItem[]; focus: SessionChapter } {
  const { user, submissions, content } = params;
  const nowMs = params.nowMs ?? Date.now();
  const rng = params.rng ?? Math.random;
  const attempts = attemptsOf(user.id, submissions);
  const chapters = content.chapters(user.grade);
  const focus = pickFocusChapter(user, attempts, chapters);

  const items: DailyItem[] = [];
  const usedIds = new Set<string>();
  const usedPrompts = new Set<string>();
  const add = (question: Question, reason: DailyReason): boolean => {
    if (usedIds.has(question.id) || usedPrompts.has(question.prompt)) return false;
    usedIds.add(question.id);
    usedPrompts.add(question.prompt);
    items.push({ question: shuffleOptions(question, rng), reason });
    return true;
  };

  // 1. Câu sai đã đến hạn ôn (kể cả câu đã sửa được nhưng tới ngày nhắc lại)
  const notebook = buildMistakeNotebook(user.id, submissions, nowMs);
  const due = [...notebook.activeMistakes, ...notebook.resolvedMistakes.filter((m) => m.dueNow)];
  // Mọi câu còn trong sổ tay do lịch ôn quyết định, không đưa ra sớm ở các phần dưới.
  const tracked = new Set([...notebook.activeMistakes, ...notebook.resolvedMistakes].map((m) => m.questionId));
  for (const m of due) {
    if (items.length >= MAX_MISTAKES) break;
    const q = content.questionForMistake(m);
    if (q) add(q, "mistake");
  }

  const lastSeen = new Map<string, number>();
  for (const a of attempts) lastSeen.set(a.questionId, new Date(a.timestamp).getTime());

  const addFromChapter = (ch: SessionChapter, level: Difficulty, reason: DailyReason) => {
    const fresh = content
      .quickQuestions(ch.id)
      .filter((q) => q.difficulty === level && !tracked.has(q.id) && nowMs - (lastSeen.get(q.id) ?? 0) > 14 * DAY_MS)
      .sort((a, b) => (lastSeen.get(a.id) ?? 0) - (lastSeen.get(b.id) ?? 0));
    for (const q of fresh) if (add(q, reason)) return;
    for (let i = 0; i < 20; i++) if (add(content.generate(ch.grade, ch.id, level), reason)) return;
  };

  const levelOf = (ch: SessionChapter) => targetDifficulty(attempts.filter((a) => a.chapterId === ch.id));

  // 2. Ôn xen kẽ các chương đã học, chương lâu chưa đụng tới được ưu tiên
  const choseFocus = user.focusChapterId === focus.id;
  const lastByChapter = new Map<string, number>();
  for (const a of attempts) lastByChapter.set(a.chapterId, new Date(a.timestamp).getTime());
  const learned = chapters
    .filter(
      (c) =>
        c.id !== focus.id &&
        (lastByChapter.has(c.id) || user.completedChapterIds.includes(c.id) || (choseFocus && c.order < focus.order))
    )
    .sort((a, b) => (lastByChapter.get(a.id) ?? 0) - (lastByChapter.get(b.id) ?? 0));
  const gaps = openGaps(user, attempts, content).filter((c) => c.id !== focus.id).slice(0, MAX_GAPS);
  for (const ch of gaps) addFromChapter(ch, levelOf(ch), "gap");
  const review = learned.filter((c) => !gaps.some((g) => g.id === c.id)).slice(0, MAX_REVIEW - gaps.length);
  for (const ch of review) addFromChapter(ch, levelOf(ch), "review");

  // 3. Phần còn lại cho chương trọng tâm: khởi động dễ, kết bằng một câu thử sức
  const t = levelOf(focus);
  const n = DAILY_SIZE - items.length;
  for (let i = 0; i < n; i++) {
    const level = i === 0 ? t - 1 : i === n - 1 ? t + 1 : t;
    addFromChapter(focus, Math.min(4, Math.max(1, level)) as Difficulty, "focus");
  }

  return { items: interleave(items), focus };
}

/** Số giây làm một câu, chặn trên 10 phút để lúc bỏ máy đi không bị tính là giờ học. */
export function elapsedSeconds(startMs: number, nowMs: number = Date.now()): number {
  return Math.min(600, Math.max(1, Math.round((nowMs - startMs) / 1000)));
}
