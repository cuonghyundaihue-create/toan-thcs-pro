import React from "react";
import { Question, QuestionAttempt } from "../types";
import { conclusionStatus, gradeQuestion } from "../engine/grader";
import { MathText } from "./MathText";

/**
 * Sau khi đã xem lời giải, học sinh tự đối chiếu bài tự luận / viết tay theo từng tiêu chí.
 * Ý đáp số do máy quyết định khi máy đọc được đáp số.
 */
export const RubricSelfCheck: React.FC<{
  question: Question;
  attempt: QuestionAttempt;
  onChange: (attempt: QuestionAttempt) => void;
}> = ({ question, attempt, onChange }) => {
  if ((question.type !== "essay" && question.type !== "handwriting") || !question.rubric?.length) return null;
  const blank = !attempt.userAnswerText?.trim() && !attempt.handwritingImages?.length;
  if (blank) return null;
  const checked = attempt.checkedRubricIds || [];
  const conclusionId = question.rubric[question.rubric.length - 1].id;
  const status = conclusionStatus(question, attempt);

  const toggle = (id: string, on: boolean) => {
    const graded = gradeQuestion(question, {
      userAnswerText: attempt.userAnswerText,
      handwritingImages: attempt.handwritingImages,
      checkedRubricIds: on ? [...checked, id] : checked.filter((x) => x !== id)
    });
    onChange({ ...attempt, ...graded, timestamp: attempt.timestamp });
  };

  return (
    <fieldset className="rounded-xl bg-white border border-indigo-200 p-4 space-y-2">
      <legend className="px-1 text-xs font-extrabold text-indigo-800">Tự đối chiếu với lời giải</legend>
      <p className="text-xs text-slate-600">Tích những ý em đã làm đúng trong bài của mình. Điểm được tính lại ngay.</p>
      {question.rubric.map((r) => {
        const locked = r.id === conclusionId && status !== "unknown";
        return (
          <label key={r.id} className={`flex items-start gap-2 text-sm text-slate-800 ${locked ? "" : "cursor-pointer"}`}>
            <input
              type="checkbox"
              disabled={locked}
              checked={checked.includes(r.id)}
              onChange={(e) => toggle(r.id, e.target.checked)}
              className="mt-1 rounded text-indigo-600"
            />
            <span>
              <MathText text={r.label} /> <strong className="text-indigo-700">(+{r.points}đ)</strong>
              {locked && (
                <span className={`block text-xs ${status === "right" ? "text-emerald-700" : "text-rose-700"}`}>
                  {status === "right" ? "Máy đã đọc được đáp số đúng." : "Đáp số em ghi chưa khớp nên ý này chưa được điểm."}
                </span>
              )}
            </span>
          </label>
        );
      })}
    </fieldset>
  );
};
