import React, { useMemo, useRef, useState } from "react";
import { CalendarCheck, CheckCircle2, ChevronRight, Play, RotateCcw, Send, Target, XCircle } from "lucide-react";
import { DIFFICULTY_LABELS, HintTier, PlacementLevel, PlacementResult, QuestionAttempt, SubmissionRecord, UserProfile } from "../types";
import { getChapterById, getChaptersByGrade } from "../data/curriculum";
import { mathContent } from "../data/mathContent";
import { buildDailyPlan, DailyItem, DailyReason, DAILY_SIZE, elapsedSeconds, shuffleOptions } from "../engine/daily";
import { gradeQuestion } from "../engine/grader";
import { nextPlacementLevel, PLACEMENT_START, placementChapters, placementResults } from "../engine/placement";
import { buildProgressiveHints, computePracticeXp } from "../engine/hints";
import { todayStr } from "../services/storage";
import { MathText } from "../components/MathText";
import { GeometryDiagram } from "../components/GeometryDiagram";
import { QuestionFigure } from "../components/QuestionFigure";
import { ProgressiveHintPanel } from "../components/ProgressiveHintPanel";

interface DailyPageProps {
  user: UserProfile;
  submissions: SubmissionRecord[];
  dueMistakeCount: number;
  onRecordSubmission: (sub: SubmissionRecord) => void;
  onSetFocusChapter: (chapterId: string | undefined) => void;
  onFinish: () => void;
  onFinishPlacement: (results: PlacementResult[]) => void;
  onOpenMistakes: () => void;
}

const REASON: Record<DailyReason, { label: string; cls: string }> = {
  mistake: { label: "Ôn câu từng sai", cls: "bg-rose-100 text-rose-800" },
  gap: { label: "Bù kiến thức nền", cls: "bg-orange-100 text-orange-800" },
  placement: { label: "Kiểm tra đầu vào", cls: "bg-violet-100 text-violet-800" },
  review: { label: "Ôn chương đã học", cls: "bg-sky-100 text-sky-800" },
  focus: { label: "Chương đang học", cls: "bg-indigo-100 text-indigo-800" },
  retry: { label: "Làm lại câu vừa sai", cls: "bg-amber-100 text-amber-800" }
};

const PLACEMENT_LABEL: Record<PlacementLevel, { label: string; cls: string }> = {
  solid: { label: "Vững", cls: "bg-emerald-100 text-emerald-800" },
  good: { label: "Khá", cls: "bg-sky-100 text-sky-800" },
  review: { label: "Cần ôn lại", cls: "bg-amber-100 text-amber-800" },
  gap: { label: "Cần học bù", cls: "bg-rose-100 text-rose-800" }
};

const MAX_RETRIES = 3;

interface Answered {
  item: DailyItem;
  attempt: QuestionAttempt;
  xp: number;
}

export const DailyPage: React.FC<DailyPageProps> = ({
  user,
  submissions,
  dueMistakeCount,
  onRecordSubmission,
  onSetFocusChapter,
  onFinish,
  onFinishPlacement,
  onOpenMistakes
}) => {
  const [queue, setQueue] = useState<DailyItem[]>([]);
  const [index, setIndex] = useState(0);
  const [answered, setAnswered] = useState<Answered[]>([]);
  const [finished, setFinished] = useState(false);

  const [selectedOpt, setSelectedOpt] = useState<number | undefined>(undefined);
  const [answerText, setAnswerText] = useState("");
  const [hintTier, setHintTier] = useState<HintTier>(0);
  const [result, setResult] = useState<Answered | null>(null);
  const startedAt = useRef(Date.now());

  const chapters = getChaptersByGrade(user.grade);
  const chosen = chapters.some((c) => c.id === user.focusChapterId) ? user.focusChapterId! : "auto";
  const autoFocus = useMemo(
    () => buildDailyPlan({ user: { ...user, focusChapterId: undefined }, submissions, content: mathContent }).focus,
    [user, submissions]
  );
  const doneToday = user.lastDailyDate === todayStr();

  const item: DailyItem | undefined = queue[index];
  const q = item?.question;
  const hints = useMemo(() => (q ? buildProgressiveHints(q, getChapterById(q.chapterId)) : []), [q]);

  const resetInputs = () => {
    setSelectedOpt(undefined);
    setAnswerText("");
    setHintTier(0);
    setResult(null);
    startedAt.current = Date.now();
  };

  const start = () => {
    setQueue(buildDailyPlan({ user, submissions, content: mathContent }).items);
    setIndex(0);
    setAnswered([]);
    setFinished(false);
    resetInputs();
  };

  const baseChapters = placementChapters(user.grade, mathContent);
  const isPlacement = queue[0]?.reason === "placement";
  const placementQuestion = (chapterId: string, level: 1 | 2 | 3 | 4): DailyItem => ({
    question: mathContent.generate(baseChapters[0].grade, chapterId, level, "short_answer"),
    reason: "placement"
  });

  const startPlacement = () => {
    setQueue(baseChapters.map((c) => placementQuestion(c.id, PLACEMENT_START)));
    setIndex(0);
    setAnswered([]);
    setFinished(false);
    resetInputs();
  };

  const canSubmit = q?.type === "mcq" ? selectedOpt !== undefined : answerText.trim().length > 0;

  const submit = () => {
    if (!item || !q || result || !canSubmit) return;
    const isRetry = item.reason === "retry";
    const attempt: QuestionAttempt = {
      ...gradeQuestion(q, { selectedOptionIndex: selectedOpt, userAnswerText: answerText }),
      hintTierUsed: hintTier,
      isMistakeReview: item.reason === "mistake"
    };
    const full = computePracticeXp({
      difficulty: q.difficulty,
      isCorrect: attempt.isCorrect,
      hintTierUsed: hintTier,
      isMistakeReview: item.reason === "mistake"
    }).xpEarned;
    // Vừa xem lời giải xong nên câu làm lại chỉ được nửa XP
    const xp = isRetry ? Math.round(full / 2) : full;
    const done: Answered = { item, attempt, xp };
    setResult(done);
    setAnswered((prev) => [...prev, done]);

    if (item.reason === "placement") {
      const level = nextPlacementLevel(attempt);
      if (level) setQueue((prev) => [...prev, placementQuestion(q.chapterId, level)]);
    }

    const retries = queue.filter((it) => it.reason === "retry").length;
    if (!attempt.isCorrect && !isRetry && item.reason !== "placement" && retries < MAX_RETRIES) {
      setQueue((prev) => [...prev, { question: shuffleOptions(q), reason: "retry" }]);
    }

    onRecordSubmission({
      id: `daily-${Date.now()}`,
      userId: user.id,
      mode: "practice",
      title: `${item.reason === "placement" ? "Kiểm tra đầu vào" : "Bài học hôm nay"}: ${q.chapterTitle}`,
      grade: q.grade,
      chapterId: q.chapterId,
      startedAt: new Date(startedAt.current).toISOString(),
      submittedAt: new Date().toISOString(),
      durationSeconds: elapsedSeconds(startedAt.current),
      score10: attempt.maxScore > 0 ? Number(((attempt.score / attempt.maxScore) * 10).toFixed(1)) : 0,
      totalPoints: attempt.score,
      maxPoints: attempt.maxScore,
      correctCount: attempt.isCorrect ? 1 : 0,
      totalQuestions: 1,
      xpEarned: xp,
      attempts: [attempt]
    });
  };

  const next = () => {
    if (index + 1 < queue.length) {
      setIndex((i) => i + 1);
      resetInputs();
    } else {
      setFinished(true);
      if (isPlacement) onFinishPlacement(placementResults(answered.map((a) => a.attempt)));
      else onFinish();
    }
  };

  // ---------- Kết quả kiểm tra đầu vào ----------
  if (finished && isPlacement) {
    const results = placementResults(answered.map((a) => a.attempt));
    const weak = results.filter((r) => r.level === "gap" || r.level === "review").length;
    return (
      <div className="max-w-3xl rounded-3xl bg-white border border-slate-200 p-8 shadow-sm space-y-6">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Kết quả kiểm tra đầu vào</h2>
          <p className="text-sm text-slate-600 mt-1">
            {weak > 0
              ? `Có ${weak} chương nền cần bù. Mỗi bài học hôm nay sẽ có thêm câu của các chương này cho tới khi em làm vững.`
              : "Kiến thức nền của em ổn. Bài học hôm nay sẽ tập trung vào chương đang học."}
          </p>
        </div>
        <ul className="divide-y divide-slate-100">
          {results.map((r) => (
            <li key={r.chapterId} className="flex items-center justify-between gap-3 py-3 text-sm font-semibold text-slate-800">
              <span>{getChapterById(r.chapterId)?.title}</span>
              <span className={`shrink-0 px-2.5 py-1 rounded-lg text-xs font-extrabold ${PLACEMENT_LABEL[r.level].cls}`}>
                {PLACEMENT_LABEL[r.level].label}
              </span>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={start}
          className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold"
        >
          <Play className="w-4 h-4 fill-white" /> Bắt đầu bài học hôm nay
        </button>
      </div>
    );
  }

  // ---------- Tổng kết ----------
  if (finished) {
    const first = answered.filter((a) => a.item.reason !== "retry");
    const correct = first.filter((a) => a.attempt.isCorrect).length;
    const xp = answered.reduce((s, a) => s + a.xp, 0);
    const byChapter = [...new Set(first.map((a) => a.attempt.chapterTitle))].map((title) => {
      const list = first.filter((a) => a.attempt.chapterTitle === title);
      return { title, total: list.length, correct: list.filter((a) => a.attempt.isCorrect).length };
    });
    const wrong = first.length - correct;
    return (
      <div className="max-w-3xl space-y-5">
        <div className="rounded-3xl bg-white border border-slate-200 p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 shrink-0" />
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">Xong bài học hôm nay!</h2>
              <p className="text-sm text-slate-600 mt-1">
                Đúng ngay lần đầu <strong>{correct}/{first.length}</strong> câu, nhận <strong>{xp} XP</strong>.
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {byChapter.map((c) => (
              <div key={c.title}>
                <div className="flex justify-between text-sm font-semibold text-slate-700">
                  <span>{c.title}</span>
                  <span>{c.correct}/{c.total}</span>
                </div>
                <div className="mt-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${(c.correct / c.total) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>

          <p className="text-sm text-slate-600 leading-relaxed">
            {wrong > 0
              ? `${wrong} câu làm sai lần đầu đã vào Sổ tay. Câu nào em sửa được thì ngày mai sẽ gặp lại, rồi sau 3, 7, 14 và 30 ngày để nhớ lâu.`
              : "Em làm đúng hết ngay lần đầu. Bài học sau sẽ khó hơn một chút."}
          </p>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={start}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold"
            >
              <RotateCcw className="w-4 h-4" /> Học thêm một lượt
            </button>
            {dueMistakeCount > 0 && (
              <button
                type="button"
                onClick={onOpenMistakes}
                className="px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-sm font-bold"
              >
                Mở Sổ tay câu sai ({dueMistakeCount})
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ---------- Màn hình bắt đầu ----------
  if (!item || !q) {
    return (
      <div className="max-w-3xl space-y-5">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Bài học hôm nay</h2>
          <p className="text-sm text-slate-500 mt-1">
            {DAILY_SIZE} câu ngắn, chọn riêng cho em. Làm sai không bị trừ điểm.
          </p>
        </div>

        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-6">
          {doneToday && (
            <div className="flex items-center gap-2 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-semibold text-emerald-800">
              <CalendarCheck className="w-5 h-5 shrink-0" /> Hôm nay em đã học xong. Muốn học thêm vẫn được.
            </div>
          )}

          <div>
            <label htmlFor="focus-chapter" className="block text-sm font-bold text-slate-800 mb-1.5">
              Ở lớp em đang học chương nào?
            </label>
            <select
              id="focus-chapter"
              value={chosen}
              onChange={(e) => onSetFocusChapter(e.target.value === "auto" ? undefined : e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm font-semibold bg-white"
            >
              <option value="auto">Tự chọn giúp em (đang là: {autoFocus.title})</option>
              {chapters.map((c) => (
                <option key={c.id} value={c.id}>
                  Chương {c.order}: {c.title}
                </option>
              ))}
            </select>
          </div>

          <ul className="space-y-2.5 text-sm text-slate-700">
            <li className="flex gap-2.5">
              <RotateCcw className="w-4 h-4 mt-0.5 text-rose-500 shrink-0" />
              Ôn lại câu từng sai khi đến ngày cần nhớ lại.
            </li>
            <li className="flex gap-2.5">
              <CalendarCheck className="w-4 h-4 mt-0.5 text-sky-500 shrink-0" />
              Trộn thêm câu của những chương đã học để không quên.
            </li>
            <li className="flex gap-2.5">
              <Target className="w-4 h-4 mt-0.5 text-indigo-500 shrink-0" />
              Còn lại là chương đang học, độ khó tăng dần theo sức em.
            </li>
          </ul>

          <button
            type="button"
            onClick={start}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold shadow-md"
          >
            <Play className="w-4 h-4 fill-white" /> {doneToday ? "Học thêm một lượt" : "Bắt đầu học"}
          </button>
        </div>

        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-md">
            <h3 className="font-extrabold text-slate-900">Kiểm tra đầu vào</h3>
            <p className="text-sm text-slate-600 mt-1">
              {baseChapters.length * 2} câu về kiến thức Lớp {baseChapters[0].grade} để tìm chỗ hổng cần bù.
              {user.placementResults &&
                ` Lần trước: ${user.placementResults.filter((r) => r.level === "solid" || r.level === "good").length}/${user.placementResults.length} chương đạt.`}
            </p>
          </div>
          <button
            type="button"
            onClick={startPlacement}
            className="px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold"
          >
            {user.placementResults ? "Kiểm tra lại" : "Làm kiểm tra"}
          </button>
        </div>
      </div>
    );
  }

  // ---------- Đang học ----------
  const progress = Math.round(((index + (result ? 1 : 0)) / (isPlacement ? baseChapters.length * 2 : queue.length)) * 100);
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-4">
        <div className="flex-1 h-3 rounded-full bg-slate-200 overflow-hidden">
          <div className="h-full bg-emerald-500 rounded-full transition-all" style={{ width: `${progress}%` }} />
        </div>
        <span className="text-sm font-extrabold text-slate-700">
          Câu {index + 1}/{isPlacement ? baseChapters.length * 2 : queue.length}
        </span>
      </div>

      <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className={`px-2.5 py-1 rounded-lg text-xs font-extrabold ${REASON[item.reason].cls}`}>
            {REASON[item.reason].label}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold">{q.chapterTitle}</span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold">
            {DIFFICULTY_LABELS[q.difficulty].short}
          </span>
        </div>

        <div className="text-lg font-semibold text-slate-900 leading-relaxed">
          <MathText text={q.prompt} />
        </div>
        {q.diagramId && <GeometryDiagram diagramId={q.diagramId} className="max-w-md" />}
        {q.figure && <QuestionFigure figure={q.figure} className="max-w-md" />}

        {q.type === "mcq" && q.options ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {q.options.map((opt, i) => {
              const picked = selectedOpt === i;
              const tone =
                result && i === q.correctOptionIndex
                  ? "border-emerald-500 bg-emerald-50"
                  : result && picked
                    ? "border-rose-500 bg-rose-50"
                    : picked
                      ? "border-indigo-600 bg-indigo-50"
                      : "border-slate-200 hover:border-indigo-300 bg-white";
              return (
                <button
                  key={i}
                  type="button"
                  disabled={Boolean(result)}
                  onClick={() => setSelectedOpt(i)}
                  className={`p-4 rounded-2xl border-2 text-left flex items-center gap-3 transition ${tone}`}
                >
                  <span
                    className={`w-8 h-8 rounded-xl font-extrabold text-sm flex items-center justify-center shrink-0 ${
                      picked ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {"ABCD"[i]}
                  </span>
                  <span className="font-semibold text-slate-800">
                    <MathText text={opt} />
                  </span>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="max-w-md">
            <label htmlFor="daily-answer" className="block text-sm font-bold text-slate-600 mb-1.5">
              Đáp số (số nguyên, số thập phân hoặc phân số như 3/4)
            </label>
            <input
              id="daily-answer"
              key={index}
              autoFocus
              autoComplete="off"
              type="text"
              disabled={Boolean(result)}
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") submit();
              }}
              className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-indigo-500 focus:outline-none text-lg font-bold"
            />
          </div>
        )}

        {!result && !isPlacement && (
          <ProgressiveHintPanel
            hints={hints}
            revealedTier={hintTier}
            onRevealNext={() => setHintTier((t) => Math.min(3, t + 1) as HintTier)}
          />
        )}

        {result && (
          <div
            role="status"
            className={`rounded-2xl p-5 border space-y-3 ${
              result.attempt.isCorrect ? "bg-emerald-50 border-emerald-200" : "bg-rose-50 border-rose-200"
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div
                className={`flex items-center gap-2 font-extrabold ${
                  result.attempt.isCorrect ? "text-emerald-900" : "text-rose-900"
                }`}
              >
                {result.attempt.isCorrect ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                {result.attempt.isCorrect
                  ? "Đúng rồi!"
                  : isPlacement
                    ? "Chưa đúng. Không sao, bài này để biết em cần ôn chỗ nào."
                    : queue[queue.length - 1].question.id === q.id && item.reason !== "retry"
                    ? "Chưa đúng. Đọc kỹ lời giải, cuối bài em sẽ làm lại câu này."
                    : "Chưa đúng. Đọc kỹ lời giải nhé, câu này sẽ được ôn lại."}
              </div>
              <span className="text-sm font-bold text-indigo-700 shrink-0">+{result.xp} XP</span>
            </div>
            {result.attempt.mistakeNote && (
              <p className="text-sm font-semibold text-rose-900">
                <MathText text={result.attempt.mistakeNote} />
              </p>
            )}
            <div className="rounded-xl bg-white p-4 border border-slate-200 space-y-2 text-sm text-slate-700">
              {q.solutionSteps.map((st, i) => (
                <div key={i} className="flex gap-2 leading-relaxed">
                  <span className="font-bold text-indigo-600 shrink-0">Bước {i + 1}:</span>
                  <MathText text={st} />
                </div>
              ))}
              <div className="pt-2 border-t border-slate-100 font-extrabold text-emerald-700">
                Đáp số: <MathText text={q.finalAnswerDisplay} />
              </div>
            </div>
          </div>
        )}

        {result ? (
          <button
            type="button"
            autoFocus
            onClick={next}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md"
          >
            {index + 1 < queue.length ? "Câu tiếp theo" : "Xem kết quả"} <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={submit}
            disabled={!canSubmit}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-sm shadow-md"
          >
            <Send className="w-4 h-4" /> Trả lời
          </button>
        )}
      </div>
    </div>
  );
};
