import {
  MistakeItem,
  MistakeNotebookSummary,
  Question,
  QuestionAttempt,
  SubmissionRecord
} from "../types";
import { getQuestionById } from "../data/questionBank";
import { paperQuestionById } from "../data/paperExams";
import { generateQuestion } from "./generator";

const DAY_MS = 86400000;
const REVIEW_INTERVALS = [1, 3, 7, 14, 30];

interface MutableTrack {
  attempt: QuestionAttempt;
  wrongCount: number;
  correctCountAfterWrong: number;
  hadResolvedBefore: boolean;
  status: "active" | "resolved";
  lastWrongAt: string;
  lastAttemptAt: string;
  lastUserAnswer?: string;
}

/**
 * Xây dựng Sổ tay ôn tập câu sai thông minh (Smart Mistake Notebook) từ lịch sử làm bài.
 * - Tự động gom các câu từng làm sai theo questionId (theo trình tự thời gian).
 * - Câu làm sai lần 1 → vào danh sách "active" (cần ôn ngay).
 * - Khi làm đúng lại câu đó (và không dùng gợi ý quá Tầng 1) → chuyển sang "resolved" (đã khắc phục).
 * - Nếu làm sai lại sau khi từng đúng (tái sai) hoặc sai >= 2 lần → gắn nhãn ưu tiên cao ("high").
 */
export function buildMistakeNotebook(
  userId: string,
  submissions: SubmissionRecord[],
  nowMs: number = Date.now()
): MistakeNotebookSummary {
  const userSubs = submissions.filter((s) => s.userId === userId);
  const allAttempts: QuestionAttempt[] = [];
  for (const sub of userSubs) {
    for (const a of sub.attempts) {
      allAttempts.push(a);
    }
  }

  // Sort chronologically ascending so state transitions are 100% deterministic
  allAttempts.sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());

  const map = new Map<string, MutableTrack>();

  for (const att of allAttempts) {
    const existing = map.get(att.questionId);
    if (!att.isCorrect) {
      if (!existing) {
        map.set(att.questionId, {
          attempt: att,
          wrongCount: 1,
          correctCountAfterWrong: 0,
          hadResolvedBefore: false,
          status: "active",
          lastWrongAt: att.timestamp,
          lastAttemptAt: att.timestamp,
          lastUserAnswer: att.userAnswerText
        });
      } else {
        existing.attempt = att;
        existing.wrongCount += 1;
        existing.correctCountAfterWrong = 0;
        existing.status = "active";
        existing.lastWrongAt = att.timestamp;
        existing.lastAttemptAt = att.timestamp;
        existing.lastUserAnswer = att.userAnswerText;
      }
    } else if (existing) {
      existing.lastAttemptAt = att.timestamp;
      // Only count as mastered if solved without revealing full Tier 3 outline (or Tier 2)
      const tierUsed = att.hintTierUsed ?? 0;
      if (tierUsed <= 1) {
        existing.correctCountAfterWrong += 1;
        existing.status = "resolved";
        existing.hadResolvedBefore = true;
      }
    }
  }

  const activeMistakes: MistakeItem[] = [];
  const resolvedMistakes: MistakeItem[] = [];

  for (const track of map.values()) {
    const isHighPriority = track.wrongCount >= 2 || (track.status === "active" && track.hadResolvedBefore);
    // Ebbinghaus simplified intervals:
    // Active mistakes are due immediately (0 days); resolved mistakes schedule reinforcement at 1d -> 3d -> 7d -> 14d -> 30d.
    const reviewIntervalDays =
      track.status === "active"
        ? 0
        : REVIEW_INTERVALS[Math.min(track.correctCountAfterWrong, REVIEW_INTERVALS.length) - 1];

    const baseTime = new Date(track.lastAttemptAt).getTime();
    const nextReviewMs = baseTime + reviewIntervalDays * DAY_MS;
    const dueNow = track.status === "active" || nowMs >= nextReviewMs;

    const item: MistakeItem = {
      questionId: track.attempt.questionId,
      grade: track.attempt.grade,
      chapterId: track.attempt.chapterId,
      chapterTitle: track.attempt.chapterTitle,
      difficulty: track.attempt.difficulty,
      type: track.attempt.type,
      prompt: track.attempt.prompt,
      finalAnswerDisplay: track.attempt.finalAnswerDisplay,
      solutionSteps: track.attempt.solutionSteps,
      wrongCount: track.wrongCount,
      correctCountAfterWrong: track.correctCountAfterWrong,
      status: track.status,
      priority: isHighPriority ? "high" : "normal",
      lastWrongAt: track.lastWrongAt,
      lastAttemptAt: track.lastAttemptAt,
      lastUserAnswer: track.lastUserAnswer,
      nextReviewAt: new Date(nextReviewMs).toISOString(),
      dueNow,
      reviewIntervalDays
    };

    if (item.status === "active") {
      activeMistakes.push(item);
    } else {
      resolvedMistakes.push(item);
    }
  }

  // Sort active: high priority first, then most recent wrong, then higher difficulty
  activeMistakes.sort((a, b) => {
    if (a.priority !== b.priority) return a.priority === "high" ? -1 : 1;
    const tDiff = new Date(b.lastWrongAt).getTime() - new Date(a.lastWrongAt).getTime();
    if (tDiff !== 0) return tDiff;
    return b.difficulty - a.difficulty;
  });

  // Sort resolved: most recently resolved first
  resolvedMistakes.sort((a, b) => new Date(b.lastAttemptAt).getTime() - new Date(a.lastAttemptAt).getTime());

  // Chapter breakdown for active mistakes
  const chapterMap = new Map<string, { chapterId: string; chapterTitle: string; grade: MistakeItem["grade"]; activeCount: number }>();
  for (const m of activeMistakes) {
    const entry = chapterMap.get(m.chapterId);
    if (entry) entry.activeCount += 1;
    else chapterMap.set(m.chapterId, { chapterId: m.chapterId, chapterTitle: m.chapterTitle, grade: m.grade, activeCount: 1 });
  }

  const totalTracked = activeMistakes.length + resolvedMistakes.length;
  const resolvedCount = resolvedMistakes.length;
  const resolutionRate = totalTracked === 0 ? 100 : Math.round((resolvedCount / totalTracked) * 100);

  return {
    activeMistakes,
    resolvedMistakes,
    totalTracked,
    resolvedCount,
    dueNowCount: activeMistakes.length + resolvedMistakes.filter((m) => m.dueNow).length,
    resolutionRate,
    byChapter: Array.from(chapterMap.values()).sort((a, b) => b.activeCount - a.activeCount)
  };
}

/**
 * Khôi phục câu hỏi đầy đủ để học sinh ôn lại ngay từ Sổ tay câu sai.
 * Nếu là câu biên soạn trong ngân hàng → lấy đúng câu đó.
 * Nếu là câu sinh động không còn trong bộ nhớ → sinh câu tương đương cùng chương & mức độ nhưng giữ ID gốc để đánh dấu khắc phục.
 */
export function resolveReviewQuestion(item: MistakeItem): Question {
  const curated = getQuestionById(item.questionId) || paperQuestionById(item.questionId);
  if (curated) return curated;

  const fresh = generateQuestion(item.grade, item.chapterId, item.difficulty, item.type);
  return {
    ...fresh,
    id: item.questionId
  };
}
