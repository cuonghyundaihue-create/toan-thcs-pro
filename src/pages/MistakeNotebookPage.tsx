import React, { useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  Award,
  BookMarked,
  CheckCircle2,
  ChevronRight,
  Flame,
  Play,
  RotateCcw,
  Send,
  Sparkles,
  XCircle
} from "lucide-react";
import {
  DIFFICULTY_LABELS,
  Grade,
  HintTier,
  MistakeItem,
  MistakeNotebookSummary,
  QUESTION_TYPE_LABELS,
  Question,
  QuestionAttempt,
  SubmissionRecord,
  UserProfile
} from "../types";
import { getChapterById } from "../data/curriculum";
import { buildProgressiveHints, computePracticeXp, MISTAKE_MASTERY_BONUS_XP, regradeSingle } from "../engine/hints";
import { RubricSelfCheck } from "../components/RubricSelfCheck";
import { gradeQuestion } from "../engine/grader";
import { elapsedSeconds } from "../engine/daily";
import { resolveReviewQuestion } from "../engine/mistakes";
import { PaperViewer } from "../components/PaperImages";
import { MathText } from "../components/MathText";
import { GeometryDiagram } from "../components/GeometryDiagram";
import { QuestionFigure } from "../components/QuestionFigure";
import { EssayEditor } from "../components/EssayEditor";
import { HandwritingCanvas } from "../components/HandwritingCanvas";
import { ProgressiveHintPanel } from "../components/ProgressiveHintPanel";

interface MistakeNotebookPageProps {
  user: UserProfile;
  notebook: MistakeNotebookSummary;
  submissions?: SubmissionRecord[];
  onRecordSubmission: (sub: SubmissionRecord) => void;
  onPracticeChapter: (grade: Grade, chapterId: string) => void;
}

export const MistakeNotebookPage: React.FC<MistakeNotebookPageProps> = ({
  user,
  notebook,
  submissions = [],
  onRecordSubmission,
  onPracticeChapter
}) => {
  const [filterTab, setFilterTab] = useState<"active" | "resolved">("active");
  const [gradeFilter, setGradeFilter] = useState<Grade | "all">("all");

  // Active Review Session state
  const [reviewQueue, setReviewQueue] = useState<MistakeItem[]>([]);
  const [reviewIdx, setReviewIdx] = useState(0);
  const [sessionResolvedCount, setSessionResolvedCount] = useState(0);

  // Inputs for current review question
  const [selectedOpt, setSelectedOpt] = useState<number | undefined>(undefined);
  const [answerText, setAnswerText] = useState("");
  const [handwritingImgs, setHandwritingImgs] = useState<string[]>([]);
  const [savedSub, setSavedSub] = useState<SubmissionRecord | null>(null);
  const [hintTier, setHintTier] = useState<HintTier>(0);
  const [result, setResult] = useState<{ attempt: QuestionAttempt; xpEarned: number; xpLabel: string } | null>(null);

  const questionStartedAt = useRef(Date.now());

  const resetInputs = () => {
    questionStartedAt.current = Date.now();
    setSelectedOpt(undefined);
    setAnswerText("");
    setHandwritingImgs([]);
    setSavedSub(null);
    setHintTier(0);
    setResult(null);
  };

  const filteredItems = useMemo(() => {
    const source = filterTab === "active" ? notebook.activeMistakes : notebook.resolvedMistakes;
    if (gradeFilter === "all") return source;
    return source.filter((m) => m.grade === gradeFilter);
  }, [filterTab, gradeFilter, notebook]);

  const currentReviewItem: MistakeItem | undefined = reviewQueue[reviewIdx];
  const currentQuestion: Question | undefined = useMemo(() => {
    if (!currentReviewItem) return undefined;
    return resolveReviewQuestion(currentReviewItem);
  }, [currentReviewItem]);

  const currentHints = useMemo(() => {
    if (!currentQuestion) return [];
    const ch = getChapterById(currentQuestion.chapterId);
    return buildProgressiveHints(currentQuestion, ch);
  }, [currentQuestion]);

  const startReview = (items: MistakeItem[]) => {
    if (items.length === 0) return;
    setReviewQueue(items);
    setReviewIdx(0);
    setSessionResolvedCount(0);
    resetInputs();
  };

  const canSubmit =
    currentQuestion?.type === "mcq"
      ? selectedOpt !== undefined
      : currentQuestion?.type === "handwriting"
        ? handwritingImgs.length > 0 || answerText.trim().length > 0
        : answerText.trim().length > 0;

  const handleSubmitReview = () => {
    if (!currentQuestion || !currentReviewItem || !canSubmit) return;
    const rawAttempt = gradeQuestion(currentQuestion, {
      selectedOptionIndex: selectedOpt,
      userAnswerText: answerText,
      handwritingImages: handwritingImgs
    });
    const attempt: QuestionAttempt = {
      ...rawAttempt,
      hintTierUsed: hintTier,
      isMistakeReview: true
    };
    const xpInfo = computePracticeXp({
      difficulty: currentQuestion.difficulty,
      isCorrect: attempt.isCorrect,
      hintTierUsed: hintTier,
      isMistakeReview: true
    });

    setResult({ attempt, xpEarned: xpInfo.xpEarned, xpLabel: xpInfo.label });
    if (attempt.isCorrect && hintTier <= 1) {
      setSessionResolvedCount((c) => c + 1);
    }

    const score10 = attempt.maxScore > 0 ? Number(((attempt.score / attempt.maxScore) * 10).toFixed(1)) : 0;
    const sub: SubmissionRecord = {
      id: `review-${Date.now()}`,
      userId: user.id,
      mode: "practice",
      title: `Ôn câu sai: ${currentQuestion.chapterTitle}`,
      grade: currentQuestion.grade,
      chapterId: currentQuestion.chapterId,
      startedAt: new Date(questionStartedAt.current).toISOString(),
      submittedAt: new Date().toISOString(),
      durationSeconds: elapsedSeconds(questionStartedAt.current),
      score10,
      totalPoints: attempt.score,
      maxPoints: attempt.maxScore,
      correctCount: attempt.isCorrect ? 1 : 0,
      totalQuestions: 1,
      xpEarned: xpInfo.xpEarned,
      attempts: [attempt]
    };
    setSavedSub(sub);
    onRecordSubmission(sub);
  };

  const handleSelfCheck = (attempt: QuestionAttempt) => {
    if (!savedSub || !result) return;
    const next = regradeSingle(savedSub, attempt);
    if (hintTier <= 1 && attempt.isCorrect !== result.attempt.isCorrect) {
      setSessionResolvedCount((c) => c + (attempt.isCorrect ? 1 : -1));
    }
    setResult({ attempt, xpEarned: next.sub.xpEarned, xpLabel: next.xpLabel });
    setSavedSub(next.sub);
    onRecordSubmission(next.sub);
  };

  const handleNextReview = () => {
    if (reviewIdx + 1 < reviewQueue.length) {
      setReviewIdx((i) => i + 1);
      resetInputs();
    } else {
      setReviewQueue([]);
      resetInputs();
    }
  };

  // Focused Review Session View
  if (currentQuestion && currentReviewItem) {
    const progressPct = Math.round(((reviewIdx + (result ? 1 : 0)) / reviewQueue.length) * 100);
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-rose-600 uppercase tracking-wide">
              <Flame className="w-4 h-4" /> Phiên ôn tập câu sai thông minh
            </div>
            <h2 className="text-2xl font-extrabold text-slate-900 mt-0.5">
              Câu {reviewIdx + 1}/{reviewQueue.length} • Đã khắc phục {sessionResolvedCount} câu
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              setReviewQueue([]);
              resetInputs();
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Quay lại Sổ tay
          </button>
        </div>

        {/* Session Progress Bar */}
        <div className="rounded-2xl bg-white border border-slate-200 p-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-slate-600">
            <span>Tiến độ phiên ôn tập</span>
            <span className="text-indigo-700">{progressPct}%</span>
          </div>
          <div className="h-2.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-indigo-500 to-emerald-500 rounded-full transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Question Card */}
        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center gap-2 pb-4 border-b border-slate-100">
            <span className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-700 text-xs font-extrabold">
              Đã sai {currentReviewItem.wrongCount} lần
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold">
              Lớp {currentQuestion.grade} • {currentQuestion.chapterTitle}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-amber-100 text-amber-800 text-xs font-bold">
              {DIFFICULTY_LABELS[currentQuestion.difficulty].name}
            </span>
            <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold">
              Làm đúng (≤ Tầng 1 gợi ý): +{MISTAKE_MASTERY_BONUS_XP} XP Khắc phục
            </span>
          </div>

          <div className="text-base font-semibold text-slate-900 leading-relaxed">
            <MathText text={currentQuestion.prompt} />
          </div>

          {currentQuestion.diagramId && <GeometryDiagram diagramId={currentQuestion.diagramId} className="max-w-md" />}
          {currentQuestion.figure && <QuestionFigure figure={currentQuestion.figure} className="max-w-md" />}

          {/* Progressive Hints */}
          <ProgressiveHintPanel
            hints={currentHints}
            revealedTier={hintTier}
            disabled={Boolean(result)}
            onRevealNext={() => setHintTier((t) => Math.min(3, t + 1) as HintTier)}
          />

          {/* Answer Input */}
          {currentQuestion.type === "mcq" && currentQuestion.options && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentQuestion.options.map((opt, idx) => {
                const letter = ["A", "B", "C", "D"][idx];
                const isSelected = selectedOpt === idx;
                const showCorrect = result && idx === currentQuestion.correctOptionIndex;
                const showWrong = result && isSelected && idx !== currentQuestion.correctOptionIndex;
                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={Boolean(result)}
                    onClick={() => setSelectedOpt(idx)}
                    className={`p-4 rounded-2xl border-2 text-left flex items-center gap-3 transition ${
                      showCorrect
                        ? "border-emerald-500 bg-emerald-50"
                        : showWrong
                          ? "border-rose-500 bg-rose-50"
                          : isSelected
                            ? "border-indigo-600 bg-indigo-50"
                            : "border-slate-200 hover:border-indigo-300 bg-white"
                    }`}
                  >
                    <span
                      className={`w-8 h-8 rounded-xl font-extrabold text-sm flex items-center justify-center shrink-0 ${
                        isSelected ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {letter}
                    </span>
                    <span className="text-sm font-semibold text-slate-800">
                      <MathText text={opt} />
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {currentQuestion.type === "short_answer" && (
            <div className="max-w-md">
              <label className="block text-xs font-bold text-slate-600 mb-1.5">
                Nhập đáp án ngắn (số nguyên, số thập phân hoặc phân số như 3/4):
              </label>
              <input
                type="text"
                disabled={Boolean(result)}
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !result) handleSubmitReview();
                }}
                placeholder="Ví dụ: 12 hoặc 3/4"
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-indigo-500 text-sm font-bold"
              />
            </div>
          )}

          {currentQuestion.type === "essay" && (
            <EssayEditor
              value={answerText}
              onChange={setAnswerText}
              disabled={Boolean(result)}
              placeholder="Trình bày lại các bước giải..."
            />
          )}

          {currentQuestion.type === "handwriting" && (
            <div className="space-y-4">
              <HandwritingCanvas value={handwritingImgs} onChange={setHandwritingImgs} disabled={Boolean(result)} />
              <input
                type="text"
                disabled={Boolean(result)}
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                placeholder="Nhập đáp số cuối cùng (nếu có)..."
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
              />
            </div>
          )}

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
            {!result ? (
              <button
                type="button"
                onClick={handleSubmitReview}
                disabled={!canSubmit}
                className="disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md transition"
              >
                <Send className="w-4 h-4" /> Nộp bài ôn tập
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNextReview}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition"
              >
                {reviewIdx + 1 < reviewQueue.length ? "Câu sai tiếp theo" : "Hoàn thành phiên ôn tập"}{" "}
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>

          {result && (
            <div
              className={`rounded-2xl p-5 border space-y-3 ${
                result.attempt.isCorrect ? "bg-emerald-50 border-emerald-200" : "bg-rose-50 border-rose-200"
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-extrabold text-sm">
                  {result.attempt.isCorrect ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-600" />
                  )}
                  <span className={result.attempt.isCorrect ? "text-emerald-900" : "text-rose-900"}>
                    {result.attempt.isCorrect
                      ? hintTier <= 1
                        ? "Tuyệt vời! Câu này đã được gỡ khỏi danh sách cần ôn!"
                        : "Đúng rồi! Hãy thử tự giải lại không dùng quá Tầng 1 gợi ý để gỡ hoàn toàn khỏi Sổ tay."
                      : "Vẫn chưa chính xác — câu này sẽ được ưu tiên nhắc ôn lại."}
                  </span>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-white text-indigo-700 border border-indigo-100">
                  +{result.xpEarned} XP • {result.xpLabel}
                </span>
              </div>

              {result.attempt.mistakeNote && (
                <p className="text-sm font-semibold text-rose-900">
                  <MathText text={result.attempt.mistakeNote} />
                </p>
              )}
              <div className="rounded-xl bg-white p-4 border border-slate-200 space-y-2">
                <div className="text-xs font-extrabold text-indigo-800">Lời giải chi tiết từng bước:</div>
                {currentQuestion.solutionSteps.map((st, idx) => (
                  <div key={idx} className="text-xs text-slate-700 flex items-start gap-2 leading-relaxed">
                    <span className="font-bold text-indigo-600 shrink-0">Bước {idx + 1}:</span>
                    <MathText text={st} />
                  </div>
                ))}
                <div className="pt-2 border-t border-slate-100 text-xs font-extrabold text-emerald-700">
                  Đáp số chuẩn: <MathText text={currentQuestion.finalAnswerDisplay} />
                </div>
              </div>
              <RubricSelfCheck question={currentQuestion} attempt={result.attempt} onChange={handleSelfCheck} />
            </div>
          )}
        </div>
      </div>
    );
  }

  // Main Mistake Notebook Dashboard View
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-extrabold text-indigo-600 uppercase tracking-wide">
            <BookMarked className="w-4 h-4" /> Lặp lại ngắt quãng thông minh
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 mt-0.5">Sổ tay ôn tập câu sai</h2>
          <p className="text-sm text-slate-500">
            Tự động lưu mọi câu làm sai từ luyện tập & kiểm tra. Làm đúng lại để gỡ khỏi sổ tay và nhận thưởng +{MISTAKE_MASTERY_BONUS_XP} XP Khắc phục!
          </p>
        </div>

        <button
          type="button"
          disabled={notebook.activeMistakes.length === 0}
          onClick={() => startReview(notebook.activeMistakes)}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-rose-600 to-indigo-600 hover:from-rose-700 hover:to-indigo-700 disabled:opacity-50 text-white text-sm font-bold shadow-md transition"
        >
          <Play className="w-4 h-4 fill-white" /> Ôn ngay toàn bộ ({notebook.activeMistakes.length} câu)
        </button>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Câu cần ôn ngay</span>
            <AlertTriangle className="w-5 h-5 text-rose-500" />
          </div>
          <div className="text-3xl font-extrabold text-rose-600 mt-2">{notebook.activeMistakes.length}</div>
          <div className="text-xs text-slate-500 mt-1">Tự động ưu tiên câu hay sai lặp lại</div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Đã khắc phục</span>
            <CheckCircle2 className="w-5 h-5 text-emerald-500" />
          </div>
          <div className="text-3xl font-extrabold text-emerald-600 mt-2">{notebook.resolvedCount}</div>
          <div className="text-xs text-slate-500 mt-1">Trên tổng {notebook.totalTracked} câu từng sai</div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Tỷ lệ loại bỏ lỗ hổng</span>
            <Sparkles className="w-5 h-5 text-indigo-500" />
          </div>
          <div className="text-3xl font-extrabold text-indigo-600 mt-2">{notebook.resolutionRate}%</div>
          <div className="mt-2 h-1.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-indigo-600 rounded-full transition-all"
              style={{ width: `${notebook.resolutionRate}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Thưởng XP Khắc phục</span>
            <Award className="w-5 h-5 text-amber-500" />
          </div>
          <div className="text-3xl font-extrabold text-amber-600 mt-2">+{MISTAKE_MASTERY_BONUS_XP} XP</div>
          <div className="text-xs text-slate-500 mt-1">Mỗi câu ôn đúng (≤ Tầng 1 gợi ý)</div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-slate-200 p-3.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterTab("active")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              filterTab === "active"
                ? "bg-rose-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Cần ôn ngay ({notebook.activeMistakes.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterTab("resolved")}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition ${
              filterTab === "resolved"
                ? "bg-emerald-600 text-white shadow-sm"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Đã khắc phục ({notebook.resolvedMistakes.length})
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-xs font-bold text-slate-500">Khối lớp:</span>
          <select
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value === "all" ? "all" : (Number(e.target.value) as Grade))}
            className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-bold bg-slate-50"
          >
            <option value="all">Tất cả Lớp 6–9</option>
            <option value={6}>Lớp 6</option>
            <option value={7}>Lớp 7</option>
            <option value={8}>Lớp 8</option>
            <option value={9}>Lớp 9</option>
          </select>
        </div>
      </div>

      {/* Mistake List */}
      {filteredItems.length === 0 ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-10 text-center space-y-3">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
          <h3 className="text-lg font-extrabold text-slate-900">
            {filterTab === "active"
              ? "Tuyệt vời! Bạn không còn câu sai nào cần ôn."
              : "Chưa có câu sai nào được khắc phục ở bộ lọc này."}
          </h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            {filterTab === "active"
              ? "Mọi lỗ hổng kiến thức đều đã được xử lý gọn gàng. Hãy tiếp tục chinh phục các chuyên đề mới hoặc làm đề kiểm tra!"
              : "Hãy bấm vào tab 'Cần ôn ngay' và làm đúng lại các câu sai để ghi nhận thành tích khắc phục."}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredItems.map((item) => (
            <div
              key={item.questionId}
              className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:border-indigo-200 transition"
            >
              <div className="space-y-2 min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-bold">
                    Lớp {item.grade} • {item.chapterTitle}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-violet-50 text-violet-700 text-[11px] font-bold">
                    {QUESTION_TYPE_LABELS[item.type]}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-amber-50 text-amber-800 text-[11px] font-bold">
                    {DIFFICULTY_LABELS[item.difficulty].short}
                  </span>
                  {item.status === "active" ? (
                    <span
                      className={`px-2.5 py-0.5 rounded-lg text-[11px] font-extrabold ${
                        item.priority === "high"
                          ? "bg-rose-100 text-rose-800"
                          : "bg-orange-50 text-orange-700"
                      }`}
                    >
                      {item.priority === "high"
                        ? `Hay sai lặp lại (${item.wrongCount} lần)`
                        : `Sai ${item.wrongCount} lần`}
                    </span>
                  ) : (
                    <span className="px-2.5 py-0.5 rounded-lg bg-emerald-100 text-emerald-800 text-[11px] font-extrabold">
                      Đã khắc phục • {item.dueNow ? "Đến hạn ôn lại" : `Ôn lại ngày ${new Date(item.nextReviewAt).toLocaleDateString("vi-VN")}`}
                    </span>
                  )}
                </div>

                <div className="text-sm font-semibold text-slate-900 leading-relaxed">
                  <MathText text={item.prompt} />
                </div>

                {(() => {
                  const source = submissions
                    .filter((s) => s.userId === user.id && s.paperExam && s.attempts.some((a) => a.questionId === item.questionId && !a.isCorrect))
                    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt))[0];
                  if (!source?.paperExam) return null;
                  const a = source.attempts.find((x) => x.questionId === item.questionId)!;
                  return (
                    <details className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs">
                      <summary className="cursor-pointer font-bold text-indigo-700">Bài thi trên giấy: {source.title} · {String(a.score).replace(".", ",")}/{String(a.maxScore).replace(".", ",")} điểm</summary>
                      <div className="mt-2 space-y-2">
                        <p><MathText text={a.feedback} /></p>
                        <PaperViewer images={source.paperExam.images} />
                      </div>
                    </details>
                  );
                })()}

                {item.lastUserAnswer && item.status === "active" && (
                  <div className="text-xs text-rose-600">
                    Đáp án gần nhất của bạn: <span className="font-bold"><MathText text={item.lastUserAnswer} /></span>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => startReview([item])}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition"
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  {item.status === "active" ? "Ôn lại câu này" : "Ôn củng cố lại"}
                </button>
                <button
                  type="button"
                  onClick={() => onPracticeChapter(item.grade, item.chapterId)}
                  className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
                >
                  Luyện cùng chương
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
