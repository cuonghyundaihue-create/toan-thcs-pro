import React, { useMemo, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronRight,
  RefreshCw,
  Send,
  Sparkles,
  XCircle
} from "lucide-react";
import {
  DIFFICULTY_LABELS,
  Difficulty,
  Grade,
  HintTier,
  QUESTION_TYPE_LABELS,
  Question,
  QuestionAttempt,
  QuestionType,
  SubmissionRecord,
  UserProfile
} from "../types";
import { getChapterById, getChaptersByGrade } from "../data/curriculum";
import { getQuestionsByFilter } from "../data/questionBank";
import { generateQuestion } from "../engine/generator";
import { gradeQuestion } from "../engine/grader";
import { elapsedSeconds } from "../engine/daily";
import { buildProgressiveHints, computePracticeXp } from "../engine/hints";
import { MathText } from "../components/MathText";
import { GeometryDiagram } from "../components/GeometryDiagram";
import { EssayEditor } from "../components/EssayEditor";
import { HandwritingCanvas } from "../components/HandwritingCanvas";
import { ProgressiveHintPanel } from "../components/ProgressiveHintPanel";

interface PracticePageProps {
  user: UserProfile;
  initialGrade?: Grade;
  initialChapterId?: string;
  onRecordSubmission: (sub: SubmissionRecord) => void;
}

export const PracticePage: React.FC<PracticePageProps> = ({
  user,
  initialGrade,
  initialChapterId,
  onRecordSubmission
}) => {
  const [grade, setGrade] = useState<Grade>(initialGrade || user.grade);
  const chapters = getChaptersByGrade(grade);
  const [chapterId, setChapterId] = useState<string>(initialChapterId || "all");
  const [difficulty, setDifficulty] = useState<Difficulty | "all">("all");
  const [qType, setQType] = useState<QuestionType | "all">("all");

  const bankQuestions = useMemo(() => {
    return getQuestionsByFilter({
      grade,
      chapterId: chapterId === "all" ? undefined : chapterId,
      difficulty: difficulty === "all" ? undefined : difficulty,
      type: qType === "all" ? undefined : qType
    });
  }, [grade, chapterId, difficulty, qType]);

  const [generatedList, setGeneratedList] = useState<Question[]>([]);
  const activeQuestions = generatedList.length > 0 ? generatedList : bankQuestions;
  const [index, setIndex] = useState(0);
  const currentQ: Question | undefined = activeQuestions[index % Math.max(1, activeQuestions.length)];

  // Answer state
  const [selectedOpt, setSelectedOpt] = useState<number | undefined>(undefined);
  const [answerText, setAnswerText] = useState("");
  const [handwritingImgs, setHandwritingImgs] = useState<string[]>([]);
  const [checkedRubric, setCheckedRubric] = useState<string[]>([]);
  const [hintTier, setHintTier] = useState<HintTier>(0);
  const [result, setResult] = useState<QuestionAttempt | null>(null);
  const [resultXp, setResultXp] = useState<{ xpEarned: number; label: string } | null>(null);

  const progressiveHints = useMemo(() => {
    if (!currentQ) return [];
    return buildProgressiveHints(currentQ, getChapterById(currentQ.chapterId));
  }, [currentQ]);

  const questionStartedAt = useRef(Date.now());

  const resetInputs = () => {
    questionStartedAt.current = Date.now();
    setSelectedOpt(undefined);
    setAnswerText("");
    setHandwritingImgs([]);
    setCheckedRubric([]);
    setHintTier(0);
    setResult(null);
    setResultXp(null);
  };

  const handleGenerateFresh = () => {
    const diffs: Difficulty[] = difficulty === "all" ? [1, 2, 3, 4] : [difficulty];
    const types: QuestionType[] = qType === "all" ? ["mcq", "short_answer", "essay", "handwriting"] : [qType];
    const fresh: Question[] = [];
    for (let i = 0; i < 6; i++) {
      fresh.push(
        generateQuestion(
          grade,
          chapterId === "all" ? undefined : chapterId,
          diffs[i % diffs.length],
          types[i % types.length]
        )
      );
    }
    setGeneratedList(fresh);
    setIndex(0);
    resetInputs();
  };

  // Chưa trả lời thì chưa chấm, tránh ghi oan một câu sai vào Sổ tay
  const canSubmit =
    currentQ?.type === "mcq"
      ? selectedOpt !== undefined
      : currentQ?.type === "handwriting"
        ? handwritingImgs.length > 0 || checkedRubric.length > 0
        : answerText.trim().length > 0;

  const handleSubmit = () => {
    if (!currentQ || !canSubmit) return;
    const rawAttempt = gradeQuestion(currentQ, {
      selectedOptionIndex: selectedOpt,
      userAnswerText: answerText,
      handwritingImages: handwritingImgs,
      checkedRubricIds: checkedRubric
    });
    const attempt: QuestionAttempt = { ...rawAttempt, hintTierUsed: hintTier };
    const xpInfo = computePracticeXp({
      difficulty: currentQ.difficulty,
      isCorrect: attempt.isCorrect,
      hintTierUsed: hintTier
    });
    setResult(attempt);
    setResultXp({ xpEarned: xpInfo.xpEarned, label: xpInfo.label });

    const score10 = attempt.maxScore > 0 ? Number(((attempt.score / attempt.maxScore) * 10).toFixed(1)) : 0;
    const xpEarned = xpInfo.xpEarned;
    const sub: SubmissionRecord = {
      id: `prac-${Date.now()}`,
      userId: user.id,
      mode: "practice",
      title: `Luyện tập: ${currentQ.chapterTitle}`,
      grade: currentQ.grade,
      chapterId: currentQ.chapterId,
      startedAt: new Date(questionStartedAt.current).toISOString(),
      submittedAt: new Date().toISOString(),
      durationSeconds: elapsedSeconds(questionStartedAt.current),
      score10,
      totalPoints: attempt.score,
      maxPoints: attempt.maxScore,
      correctCount: attempt.isCorrect ? 1 : 0,
      totalQuestions: 1,
      xpEarned,
      attempts: [attempt]
    };
    onRecordSubmission(sub);
  };

  const handleNext = () => {
    setIndex((prev) => prev + 1);
    resetInputs();
  };

  return (
    <div className="space-y-5">
      {/* Header & Generator Button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Kho bài tập Dễ → Khó</h2>
          <p className="text-sm text-slate-500">
            120+ bài biên soạn chuẩn GDPT 2018 + Bộ sinh bài toán tham số hóa không trùng lặp
          </p>
        </div>
        <button
          onClick={handleGenerateFresh}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-700 hover:to-violet-700 text-white text-sm font-bold shadow-md transition"
        >
          <Sparkles className="w-4 h-4" /> Sinh bộ đề mới không trùng lặp
        </button>
      </div>

      {/* Filters */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Khối lớp</label>
          <select
            value={grade}
            onChange={(e) => {
              setGrade(Number(e.target.value) as Grade);
              setChapterId("all");
              setGeneratedList([]);
              setIndex(0);
              resetInputs();
            }}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold bg-slate-50"
          >
            <option value={6}>Toán Lớp 6</option>
            <option value={7}>Toán Lớp 7</option>
            <option value={8}>Toán Lớp 8</option>
            <option value={9}>Toán Lớp 9</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Chuyên đề / Chương</label>
          <select
            value={chapterId}
            onChange={(e) => {
              setChapterId(e.target.value);
              setGeneratedList([]);
              setIndex(0);
              resetInputs();
            }}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold bg-slate-50"
          >
            <option value="all">Tất cả 5 chương Lớp {grade}</option>
            {chapters.map((c) => (
              <option key={c.id} value={c.id}>
                Chương {c.order}: {c.title}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Mức độ (Dễ → Khó)</label>
          <select
            value={difficulty}
            onChange={(e) => {
              setDifficulty(e.target.value === "all" ? "all" : (Number(e.target.value) as Difficulty));
              setGeneratedList([]);
              setIndex(0);
              resetInputs();
            }}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold bg-slate-50"
          >
            <option value="all">Tất cả 4 mức độ</option>
            <option value={1}>1. Nhận biết (Dễ)</option>
            <option value={2}>2. Thông hiểu (Trung bình)</option>
            <option value={3}>3. Vận dụng (Khó)</option>
            <option value={4}>4. Vận dụng cao (Rất khó)</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-bold text-slate-500 uppercase mb-1">Hình thức làm bài</label>
          <select
            value={qType}
            onChange={(e) => {
              setQType(e.target.value as QuestionType | "all");
              setGeneratedList([]);
              setIndex(0);
              resetInputs();
            }}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-semibold bg-slate-50"
          >
            <option value="all">Tất cả 4 hình thức</option>
            <option value="mcq">Trắc nghiệm 4 lựa chọn</option>
            <option value="short_answer">Điền đáp án ngắn</option>
            <option value="essay">Tự luận (Trình bày bước giải)</option>
            <option value="handwriting">Bài viết tay (Bảng vẽ / Tải ảnh)</option>
          </select>
        </div>
      </div>

      {/* Active Question Card */}
      {currentQ ? (
        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-extrabold">
                Câu {(index % activeQuestions.length) + 1}/{activeQuestions.length}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold">
                {currentQ.chapterTitle}
              </span>
              <span
                className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                  currentQ.difficulty === 1
                    ? "bg-emerald-100 text-emerald-800"
                    : currentQ.difficulty === 2
                      ? "bg-sky-100 text-sky-800"
                      : currentQ.difficulty === 3
                        ? "bg-amber-100 text-amber-800"
                        : "bg-rose-100 text-rose-800"
                }`}
              >
                {DIFFICULTY_LABELS[currentQ.difficulty].name}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-violet-100 text-violet-800 text-xs font-bold">
                {QUESTION_TYPE_LABELS[currentQ.type]}
              </span>
              {currentQ.isGenerated && (
                <span className="px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-700 text-[11px] font-bold">
                  Sinh tự động mới
                </span>
              )}
            </div>

            <span className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-lg">
              Gợi ý đã mở: {hintTier}/3 tầng
            </span>
          </div>

          <div className="text-base font-semibold text-slate-900 leading-relaxed">
            <MathText text={currentQ.prompt} />
          </div>

          {currentQ.diagramId && <GeometryDiagram diagramId={currentQ.diagramId} className="max-w-md" />}

          <ProgressiveHintPanel
            hints={progressiveHints}
            revealedTier={hintTier}
            disabled={Boolean(result)}
            onRevealNext={() => setHintTier((t) => Math.min(3, t + 1) as HintTier)}
          />

          {/* Answer Area by Type */}
          {currentQ.type === "mcq" && currentQ.options && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {currentQ.options.map((opt, idx) => {
                const letter = ["A", "B", "C", "D"][idx];
                const isSelected = selectedOpt === idx;
                const showCorrect = result && idx === currentQ.correctOptionIndex;
                const showWrong = result && isSelected && idx !== currentQ.correctOptionIndex;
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

          {currentQ.type === "short_answer" && (
            <div className="max-w-md">
              <label className="block text-xs font-bold text-slate-600 mb-1.5">
                Nhập đáp án ngắn (hỗ trợ số nguyên, số thập phân hoặc phân số như 3/4):
              </label>
              <input
                type="text"
                disabled={Boolean(result)}
                value={answerText}
                onChange={(e) => setAnswerText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !result) handleSubmit();
                }}
                placeholder="Ví dụ: 12 hoặc 3/4 hoặc -5"
                className="w-full px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-indigo-500 focus:outline-none text-base font-bold text-slate-900"
              />
            </div>
          )}

          {currentQ.type === "essay" && (
            <div className="space-y-3">
              <EssayEditor value={answerText} onChange={setAnswerText} disabled={Boolean(result)} />
              <p className="text-xs text-slate-500">
                Hệ thống tự động chấm theo các bước biến đổi chính & đáp số cuối trong thang điểm rubric ({currentQ.maxPoints} điểm).
              </p>
            </div>
          )}

          {currentQ.type === "handwriting" && (
            <div className="space-y-4">
              <HandwritingCanvas value={handwritingImgs} onChange={setHandwritingImgs} disabled={Boolean(result)} />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-1">
                    Đáp số cuối cùng (tùy chọn để chấm nhanh):
                  </label>
                  <input
                    type="text"
                    disabled={Boolean(result)}
                    value={answerText}
                    onChange={(e) => setAnswerText(e.target.value)}
                    placeholder="Nhập đáp số cuối bạn giải được..."
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
                  />
                </div>
                {currentQ.rubric && (
                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                    <div className="text-xs font-bold text-slate-700 mb-1.5">
                      Tiêu chí tự đối chiếu / chấm rubric ({currentQ.maxPoints} điểm):
                    </div>
                    <div className="space-y-1.5">
                      {currentQ.rubric.map((r) => (
                        <label key={r.id} className="flex items-start gap-2 text-xs text-slate-700 cursor-pointer">
                          <input
                            type="checkbox"
                            disabled={Boolean(result)}
                            checked={checkedRubric.includes(r.id)}
                            onChange={(e) => {
                              if (e.target.checked) setCheckedRubric((prev) => [...prev, r.id]);
                              else setCheckedRubric((prev) => prev.filter((id) => id !== r.id));
                            }}
                            className="mt-0.5 rounded text-indigo-600"
                          />
                          <span>
                            {r.label} <strong className="text-indigo-700">(+{r.points}đ)</strong>
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            {!result ? (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!canSubmit}
                className="disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md transition"
              >
                <Send className="w-4 h-4" /> Nộp bài & Chấm điểm ngay
              </button>
            ) : (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-sm shadow-md transition"
              >
                Câu tiếp theo <ChevronRight className="w-4 h-4" />
              </button>
            )}

            <button
              type="button"
              onClick={handleGenerateFresh}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Đổi bài tương tự
            </button>
          </div>

          {/* Result & Step-by-step solution */}
          {result && (
            <div
              className={`rounded-2xl p-5 border space-y-3 ${
                result.isCorrect ? "bg-emerald-50 border-emerald-200" : "bg-rose-50 border-rose-200"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 font-extrabold text-sm">
                  {result.isCorrect ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-600" />
                  )}
                  <span className={result.isCorrect ? "text-emerald-900" : "text-rose-900"}>
                    {result.isCorrect ? "Chính xác!" : "Cần xem lại lời giải"} — Điểm: {result.score}/{result.maxScore}
                  </span>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-white text-indigo-700 border border-indigo-100">
                  +{resultXp?.xpEarned ?? (result.isCorrect ? 20 + currentQ.difficulty * 8 : 5)} XP{resultXp?.label ? ` • ${resultXp.label}` : ""}
                </span>
              </div>
              <p className="text-xs text-slate-700">
                <MathText text={result.feedback} />
              </p>
              <div className="rounded-xl bg-white p-4 border border-slate-200 space-y-2">
                <div className="text-xs font-extrabold text-indigo-800">Lời giải chi tiết từng bước:</div>
                {currentQ.solutionSteps.map((st, idx) => (
                  <div key={idx} className="text-xs text-slate-700 flex items-start gap-2 leading-relaxed">
                    <span className="font-bold text-indigo-600 shrink-0">Bước {idx + 1}:</span>
                    <MathText text={st} />
                  </div>
                ))}
                <div className="pt-2 border-t border-slate-100 text-xs font-extrabold text-emerald-700">
                  Đáp số chuẩn: <MathText text={currentQ.finalAnswerDisplay} />
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-slate-200 p-8 text-center space-y-3">
          <p className="text-sm font-semibold text-slate-600">
            Chưa có bài biên soạn sẵn khớp bộ lọc này. Bấm nút bên dưới để sinh ngay bộ bài tập mới!
          </p>
          <button
            onClick={handleGenerateFresh}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold"
          >
            <Sparkles className="w-4 h-4" /> Sinh bài tập mới ngay
          </button>
        </div>
      )}
    </div>
  );
};
