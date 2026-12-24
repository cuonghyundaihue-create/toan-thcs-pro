/**
 * Kiểm tra đầu vào: mỗi chương nền hỏi một câu Thông hiểu; đúng thì hỏi tiếp câu Vận dụng,
 * sai thì lùi về câu Nhận biết. Không chứa kiến thức riêng của môn Toán.
 */
import { Difficulty, Grade, PlacementLevel, PlacementResult } from "../types";
import { ContentSource, SessionChapter } from "./daily";

export interface PlacementAnswer {
  chapterId: string;
  difficulty: Difficulty;
  isCorrect: boolean;
}

export const PLACEMENT_START: Difficulty = 2;

/** Chương nền của lớp đang học là chương trình lớp ngay dưới. Lớp 6 chưa có lớp dưới nên dùng chính lớp 6. */
export function placementChapters(grade: Grade, content: ContentSource): SessionChapter[] {
  return content.chapters((grade > 6 ? grade - 1 : 6) as Grade);
}

/** Mức của câu tiếp theo trong chương, null nếu đã hỏi đủ. */
export function nextPlacementLevel(answer: PlacementAnswer): Difficulty | null {
  if (answer.difficulty !== PLACEMENT_START) return null;
  return answer.isCorrect ? 3 : 1;
}

export function placementResults(answers: PlacementAnswer[]): PlacementResult[] {
  const ids = [...new Set(answers.map((a) => a.chapterId))];
  return ids.map((chapterId) => {
    const right = (d: Difficulty) => answers.some((a) => a.chapterId === chapterId && a.difficulty === d && a.isCorrect);
    const level: PlacementLevel = right(2) ? (right(3) ? "solid" : "good") : right(1) ? "review" : "gap";
    return { chapterId, level };
  });
}

/** Các chương cần bù, chỗ hổng nặng xếp trước. */
export function gapChapters(results: PlacementResult[]): string[] {
  return [...results.filter((r) => r.level === "gap"), ...results.filter((r) => r.level === "review")].map((r) => r.chapterId);
}
