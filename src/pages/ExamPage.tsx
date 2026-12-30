import React, { useEffect, useState } from "react";
import {
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  PenTool,
  Play,
  RotateCcw,
  Send,
  XCircle
} from "lucide-react";
import {
  DIFFICULTY_LABELS,
  ExamKind,
  Grade,
  QUESTION_TYPE_LABELS,
  Question,
  QuestionAttempt,
  SubmissionRecord,
  UserProfile
} from "../types";
import { getChaptersByGrade } from "../data/curriculum";
import { PAPER_EXAMS } from "../data/paperExams";
import { buildExam } from "../engine/exam";
import { gradeQuestion } from "../engine/grader";
import { MathText } from "../components/MathText";
import { GeometryDiagram } from "../components/GeometryDiagram";
import { QuestionFigure } from "../components/QuestionFigure";
import { EssayEditor } from "../components/EssayEditor";
import { HandwritingCanvas } from "../components/HandwritingCanvas";
import { RubricSelfCheck } from "../components/RubricSelfCheck";

interface ExamPageProps {
  user: UserProfile;
  submissions: SubmissionRecord[];
  initialGrade?: Grade;
  initialChapterId?: string;
  onRecordSubmission: (sub: SubmissionRecord) => void;
  onOpenLibrary?: () => void;
}

const EXAM_PRESETS: { kind: ExamKind; title: string; minutes: number; count: number; desc: string; badge: string }[] = [
  {
    kind: "chapter_15",
    title: "Kiểm tra hết chương (15 phút)",
    minutes: 15,
    count: 6,
    desc: "Phủ đủ 4 mức độ (Nhận biết → Vận dụng cao) của chương đã chọn, gồm trắc nghiệm, tự luận & viết tay.",
    badge: "Hết phần bài học"
  },
  {
    kind: "periodic_15",
    title: "Kiểm tra định kỳ 15 phút",
    minutes: 15,
    count: 6,
    desc: "Đề kiểm tra thường xuyên tổng hợp nhiều chương trong khối lớp.",
    badge: "Định kỳ 15p"
  },
  {
    kind: "midterm_45",
    title: "Kiểm tra Giữa kỳ (45 phút)",
    minutes: 45,
    count: 10,
    desc: "Cấu trúc chuẩn giữa kỳ: 5 Trắc nghiệm + 2 Điền đáp án + 2 Tự luận + 1 Bài viết tay.",
    badge: "Giữa kỳ 45p"
  },
  {
    kind: "final_60",
    title: "Thi Học kỳ tổng hợp (60 phút)",
    minutes: 60,
    count: 12,
    desc: "Đề tổng hợp toàn diện cả khối lớp, có câu phân loại điểm 9–10.",
    badge: "Cuối kỳ 60p"
  }
];

interface DraftAnswer {
  selectedOptionIndex?: number;
  userAnswerText?: string;
  handwritingImages?: string[];
  checkedRubricIds?: string[];
}

export const ExamPage: React.FC<ExamPageProps> = ({
  user,
  submissions,
  initialGrade,
  initialChapterId,
  onRecordSubmission,
  onOpenLibrary
}) => {
  const [grade, setGrade] = useState<Grade>(initialGrade || user.grade);
  const chapters = getChaptersByGrade(grade);
  const [chapterId, setChapterId] = useState<string>(initialChapterId || chapters[0]?.id || "g8-c1");

  const [activeExam, setActiveExam] = useState<{
    kind: ExamKind;
    title: string;
    totalSeconds: number;
    questions: Question[];
    startedAt: string;
  } | null>(null);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, DraftAnswer>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submittedRecord, setSubmittedRecord] = useState<SubmissionRecord | null>(null);

  useEffect(() => {
    if (!activeExam || submittedRecord) return;
    if (secondsLeft <= 0) {
      handleFinishExam();
      return;
    }
    const timer = setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [activeExam, secondsLeft, submittedRecord]);

  const startExam = (preset: (typeof EXAM_PRESETS)[number]) => {
    const isChapter = preset.kind === "chapter_15";
    const selected = buildExam({
      userId: user.id,
      submissions,
      grade,
      chapterId: isChapter ? chapterId : undefined,
      count: preset.count
    });

    const chTitle = chapters.find((c) => c.id === chapterId)?.title || "";
    setActiveExam({
      kind: preset.kind,
      title: isChapter ? `Kiểm tra hết chương: ${chTitle} (Lớp ${grade})` : `${preset.title} — Toán Lớp ${grade}`,
      totalSeconds: preset.minutes * 60,
      questions: selected,
      startedAt: new Date().toISOString()
    });
    setSecondsLeft(preset.minutes * 60);
    setAnswers({});
    setCurrentIdx(0);
    setSubmittedRecord(null);
  };

  const saveRecord = (attempts: QuestionAttempt[], previous?: SubmissionRecord) => {
    if (!activeExam) return;
    const totalPoints = Number(attempts.reduce((s, a) => s + a.score, 0).toFixed(2));
    const maxPoints = Number(attempts.reduce((s, a) => s + a.maxScore, 0).toFixed(2));
    const score10 = maxPoints > 0 ? Number(((totalPoints / maxPoints) * 10).toFixed(1)) : 0;
    const record: SubmissionRecord = {
      id: previous?.id ?? `exam-${Date.now()}`,
      userId: user.id,
      mode: "exam",
      examKind: activeExam.kind,
      title: activeExam.title,
      grade,
      chapterId: activeExam.kind === "chapter_15" ? chapterId : undefined,
      startedAt: activeExam.startedAt,
      submittedAt: previous?.submittedAt ?? new Date().toISOString(),
      durationSeconds: previous?.durationSeconds ?? Math.max(10, activeExam.totalSeconds - secondsLeft),
      score10,
      totalPoints,
      maxPoints,
      correctCount: attempts.filter((a) => a.isCorrect).length,
      totalQuestions: attempts.length,
      xpEarned: Math.round(score10 * 15) + 25,
      attempts
    };
    setSubmittedRecord(record);
    onRecordSubmission(record);
  };

  const handleFinishExam = () => {
    if (!activeExam || submittedRecord) return;
    saveRecord(activeExam.questions.map((q) => gradeQuestion(q, answers[q.id] || {})));
  };

  const handleSelfCheck = (index: number, attempt: QuestionAttempt) => {
    if (!submittedRecord) return;
    saveRecord(submittedRecord.attempts.map((a, i) => (i === index ? attempt : a)), submittedRecord);
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  // Result Review Screen
  if (submittedRecord && activeExam) {
    return (
      <div className="space-y-6">
        <div className="rounded-3xl bg-gradient-to-r from-indigo-600 to-emerald-600 text-white p-7 shadow-lg flex flex-wrap items-center justify-between gap-6">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-indigo-100">Kết quả bài kiểm tra</div>
            <h2 className="text-2xl font-extrabold mt-1">{submittedRecord.title}</h2>
            <p className="text-sm text-indigo-100 mt-1">
              Đúng {submittedRecord.correctCount}/{submittedRecord.totalQuestions} câu • Tổng điểm quy đổi: {submittedRecord.totalPoints}/{submittedRecord.maxPoints} • Nhận +{submittedRecord.xpEarned} XP
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-white/15 backdrop-blur-md px-6 py-4 text-center border border-white/25">
              <div className="text-3xl font-black">{submittedRecord.score10}</div>
              <div className="text-xs font-bold text-indigo-100">Thang điểm 10</div>
            </div>
            <button
              onClick={() => {
                setActiveExam(null);
                setSubmittedRecord(null);
              }}
              className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-white text-indigo-700 text-sm font-bold hover:bg-indigo-50"
            >
              <RotateCcw className="w-4 h-4" /> Làm đề khác
            </button>
          </div>
        </div>

        {submittedRecord.attempts.some((a) => a.userAnswerText?.trim() || a.handwritingImages?.length) &&
          activeExam.questions.some((q) => q.type === "essay" || q.type === "handwriting") && (
            <p className="rounded-2xl bg-amber-50 border border-amber-200 px-5 py-4 text-sm font-semibold text-amber-900">
              Phần tự luận và viết tay cần em tự đối chiếu: đọc lời giải bên dưới rồi tích những ý đã làm đúng. Điểm được tính lại ngay.
            </p>
          )}

        <div className="space-y-4">
          {submittedRecord.attempts.map((att, idx) => (
            <div key={idx} className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {att.isCorrect ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-500" />
                  )}
                  <span className="font-extrabold text-sm text-slate-900">
                    Câu {idx + 1} ({QUESTION_TYPE_LABELS[att.type]})
                  </span>
                </div>
                <span className="text-xs font-extrabold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-800">
                  {att.score}/{att.maxScore} điểm
                </span>
              </div>
              <div className="text-sm font-semibold text-slate-800">
                <MathText text={att.prompt} />
              </div>
              <div className="text-xs text-slate-600">
                <MathText text={att.feedback} />
              </div>
              {att.handwritingImages && att.handwritingImages.length > 0 && (
                <div className="flex flex-wrap gap-3 pt-1">
                  {att.handwritingImages.map((img, i) => (
                    <img
                      key={i}
                      src={img}
                      alt={`Bài viết tay trang ${i + 1}`}
                      className="h-36 rounded-xl border border-slate-200 shadow-sm bg-white"
                    />
                  ))}
                </div>
              )}
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-1">
                <div className="text-xs font-bold text-indigo-800">Lời giải chuẩn:</div>
                {att.solutionSteps.map((st, sIdx) => (
                  <div key={sIdx} className="text-xs text-slate-700">
                    • <MathText text={st} />
                  </div>
                ))}
                <div className="text-xs font-bold text-emerald-700 pt-1">
                  Đáp số: <MathText text={att.finalAnswerDisplay} />
                </div>
              </div>
              <RubricSelfCheck
                question={activeExam.questions[idx]}
                attempt={att}
                onChange={(next) => handleSelfCheck(idx, next)}
              />
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Active Exam Runner
  if (activeExam) {
    const q = activeExam.questions[currentIdx];
    const draft = answers[q.id] || {};
    const updateDraft = (patch: Partial<DraftAnswer>) => {
      setAnswers((prev) => ({ ...prev, [q.id]: { ...prev[q.id], ...patch } }));
    };

    const isAnswered = (qid: string) => {
      const d = answers[qid];
      if (!d) return false;
      return (
        d.selectedOptionIndex !== undefined ||
        Boolean(d.userAnswerText?.trim()) ||
        Boolean(d.handwritingImages && d.handwritingImages.length > 0)
      );
    };

    return (
      <div className="space-y-5">
        {/* Top bar */}
        <div className="rounded-2xl bg-slate-900 text-white px-5 py-4 flex flex-wrap items-center justify-between gap-4 shadow-md">
          <div>
            <div className="text-xs text-slate-400 font-semibold">ĐANG LÀM BÀI KIỂM TRA</div>
            <h3 className="text-base font-extrabold">{activeExam.title}</h3>
          </div>
          <div className="flex items-center gap-4">
            <div
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl font-mono text-lg font-extrabold ${
                secondsLeft < 120 ? "bg-rose-500/20 text-rose-300 border border-rose-400/40" : "bg-white/10 text-amber-300"
              }`}
            >
              <Clock className="w-5 h-5" /> {formatTime(secondsLeft)}
            </div>
            <button
              onClick={handleFinishExam}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-sm transition"
            >
              <Send className="w-4 h-4" /> Nộp bài & Chấm ngay
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Question Palette */}
          <div className="lg:col-span-3 rounded-2xl bg-white border border-slate-200 p-4 shadow-sm h-fit space-y-4">
            <div className="text-xs font-extrabold text-slate-600 uppercase">Danh sách câu hỏi</div>
            <div className="grid grid-cols-4 gap-2">
              {activeExam.questions.map((item, idx) => {
                const done = isAnswered(item.id);
                return (
                  <button
                    key={item.id}
                    onClick={() => setCurrentIdx(idx)}
                    className={`py-2 rounded-xl text-xs font-extrabold border transition ${
                      currentIdx === idx
                        ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                        : done
                          ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
            <div className="text-[11px] text-slate-500 space-y-1 pt-2 border-t border-slate-100">
              <div>• Đã làm: <strong>{activeExam.questions.filter((x) => isAnswered(x.id)).length}/{activeExam.questions.length}</strong> câu</div>
              <div>• Gồm đủ Trắc nghiệm, Tự luận & Viết tay</div>
            </div>
          </div>

          {/* Current Question */}
          <div className="lg:col-span-9 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-extrabold">
                Câu {currentIdx + 1}/{activeExam.questions.length}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-violet-100 text-violet-800 text-xs font-bold">
                {QUESTION_TYPE_LABELS[q.type]} ({q.maxPoints} điểm)
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold">
                {DIFFICULTY_LABELS[q.difficulty].short}
              </span>
            </div>

            <div className="text-base font-semibold text-slate-900 leading-relaxed">
              <MathText text={q.prompt} />
            </div>

            {q.diagramId && <GeometryDiagram diagramId={q.diagramId} className="max-w-md" />}
            {q.figure && <QuestionFigure figure={q.figure} className="max-w-md" />}

            {q.type === "mcq" && q.options && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {q.options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => updateDraft({ selectedOptionIndex: idx })}
                    className={`p-4 rounded-2xl border-2 text-left flex items-center gap-3 transition ${
                      draft.selectedOptionIndex === idx
                        ? "border-indigo-600 bg-indigo-50"
                        : "border-slate-200 hover:border-indigo-300"
                    }`}
                  >
                    <span className="w-7 h-7 rounded-lg bg-slate-100 text-slate-700 font-bold text-xs flex items-center justify-center">
                      {["A", "B", "C", "D"][idx]}
                    </span>
                    <span className="text-sm font-semibold">
                      <MathText text={opt} />
                    </span>
                  </button>
                ))}
              </div>
            )}

            {q.type === "short_answer" && (
              <input
                type="text"
                value={draft.userAnswerText || ""}
                onChange={(e) => updateDraft({ userAnswerText: e.target.value })}
                placeholder="Nhập đáp án ngắn (số hoặc phân số)..."
                className="w-full max-w-md px-4 py-3 rounded-xl border-2 border-slate-200 focus:border-indigo-500 focus:outline-none text-base font-bold"
              />
            )}

            {q.type === "essay" && (
              <EssayEditor
                value={draft.userAnswerText || ""}
                onChange={(val) => updateDraft({ userAnswerText: val })}
              />
            )}

            {q.type === "handwriting" && (
              <div className="space-y-3">
                <HandwritingCanvas
                  value={draft.handwritingImages || []}
                  onChange={(imgs) => updateDraft({ handwritingImages: imgs })}
                />
                <input
                  type="text"
                  value={draft.userAnswerText || ""}
                  onChange={(e) => updateDraft({ userAnswerText: e.target.value })}
                  placeholder="Đáp số cuối cùng (nếu đề hỏi một số)..."
                  className="w-full max-w-md px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
                />
              </div>
            )}

            <div className="flex items-center justify-between pt-3 border-t border-slate-100">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                className="px-4 py-2 rounded-xl border border-slate-200 text-sm font-bold text-slate-700 disabled:opacity-40"
              >
                ← Câu trước
              </button>
              {currentIdx < activeExam.questions.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setCurrentIdx((i) => i + 1)}
                  className="px-5 py-2 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700"
                >
                  Câu tiếp theo →
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinishExam}
                  className="px-5 py-2 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700"
                >
                  Hoàn tất & Nộp bài
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Exam Selection Lobby
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Kiểm tra định kỳ & Tự luận / Viết tay</h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Chọn hình thức kiểm tra hết chương, 15 phút, Giữa kỳ 45 phút hoặc Cuối kỳ 60 phút có đồng hồ đếm ngược
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={grade}
            onChange={(e) => {
              const g = Number(e.target.value) as Grade;
              setGrade(g);
              setChapterId(getChaptersByGrade(g)[0]?.id || "");
            }}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-bold text-slate-800 shadow-sm"
          >
            <option value={6}>Toán Lớp 6</option>
            <option value={7}>Toán Lớp 7</option>
            <option value={8}>Toán Lớp 8</option>
            <option value={9}>Toán Lớp 9</option>
          </select>

          <select
            value={chapterId}
            onChange={(e) => setChapterId(e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-semibold text-slate-700 shadow-sm max-w-xs"
          >
            {chapters.map((c) => (
              <option key={c.id} value={c.id}>
                Chương {c.order}: {c.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {onOpenLibrary && (
        <div className="rounded-2xl border border-indigo-200 bg-indigo-50 p-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-extrabold text-indigo-900">Kho đề thi chọn lọc và chấm bài trên giấy</p>
            <p className="text-sm text-indigo-800">{PAPER_EXAMS.length} đề cho lớp 6–9, trong đó lớp 7 có {PAPER_EXAMS.filter((e) => e.grade === 7).length} đề, kèm lời giải và barem. Làm bài ra giấy rồi nộp ảnh để chấm điểm.</p>
          </div>
          <button type="button" onClick={onOpenLibrary} className="rounded-xl bg-indigo-600 px-4 py-2 text-sm font-bold text-white">Mở kho đề thi</button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {EXAM_PRESETS.map((preset) => (
          <div
            key={preset.kind}
            className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm hover:shadow-md hover:border-indigo-300 transition flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-extrabold">
                  {preset.badge}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-bold text-slate-500">
                  <Clock className="w-3.5 h-3.5" /> {preset.minutes} phút • {preset.count} câu
                </span>
              </div>
              <h3 className="text-lg font-extrabold text-slate-900">{preset.title}</h3>
              <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">{preset.desc}</p>
              <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-semibold text-slate-600">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100">
                  <ClipboardCheck className="w-3.5 h-3.5 text-indigo-600" /> Trắc nghiệm & Điền số
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100">
                  <FileText className="w-3.5 h-3.5 text-sky-600" /> Tự luận có thanh ký hiệu
                </span>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100">
                  <PenTool className="w-3.5 h-3.5 text-emerald-600" /> Bảng viết tay & Tải ảnh
                </span>
              </div>
            </div>

            <button
              onClick={() => startExam(preset)}
              className="mt-6 w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-sm transition"
            >
              <Play className="w-4 h-4 fill-white" /> Bắt đầu làm bài ngay
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};
