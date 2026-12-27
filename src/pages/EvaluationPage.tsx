import React, { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BarChart3,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Image as ImageIcon,
  TrendingUp,
  XCircle
} from "lucide-react";
import { Grade, QUESTION_TYPE_LABELS, StudentEvaluation, SubmissionRecord, UserProfile } from "../types";
import { MathText } from "../components/MathText";
import { PaperResultView } from "../components/PaperResultView";

interface EvaluationPageProps {
  user: UserProfile;
  evaluation: StudentEvaluation;
  submissions: SubmissionRecord[];
  initialDrilldown?: string;
  onPracticeWeakness: (grade: Grade, chapterId: string) => void;
}

export const EvaluationPage: React.FC<EvaluationPageProps> = ({
  user,
  evaluation,
  submissions,
  initialDrilldown,
  onPracticeWeakness
}) => {
  const [detailTab, setDetailTab] = useState<"all" | "exams" | "wrong" | "handwriting">(
    initialDrilldown === "exams"
      ? "exams"
      : initialDrilldown === "wrong"
        ? "wrong"
        : "all"
  );
  const [expandedSubId, setExpandedSubId] = useState<string | null>(submissions[0]?.id || null);

  const userSubs = submissions
    .filter((s) => s.userId === user.id)
    .sort((a, b) => new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime());

  const wrongAttempts = userSubs.flatMap((s) => s.attempts.filter((a) => !a.isCorrect));
  const handwritingAttempts = userSubs.flatMap((s) =>
    s.attempts
      .filter((a) => (a.handwritingImages && a.handwritingImages.length > 0) || s.paperExam)
      .map((a) => s.paperExam ? { ...a, handwritingImages: s.paperExam.images } : a)
  );

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">Đánh giá chất lượng học sinh</h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Phân tích năng lực theo 4 mức độ & từng chuyên đề — Mọi số liệu tổng đều bấm xem chi tiết từng bài làm
        </p>
      </div>

      {/* Clickable KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          { key: "all" as const, label: "Tổng bài đã hoàn thành", value: `${evaluation.totalSubmissions} bài`, sub: `${evaluation.totalQuestionsAnswered} câu hỏi đã giải`, icon: BarChart3, color: "indigo" },
          { key: "all" as const, label: "Điểm trung bình", value: `${evaluation.averageScore10}/10`, sub: `Thời gian học: ${evaluation.totalStudyMinutes} phút`, icon: Award, color: "emerald" },
          { key: "wrong" as const, label: "Tỷ lệ chính xác", value: `${evaluation.overallAccuracy}%`, sub: `${evaluation.totalCorrect} đúng • ${wrongAttempts.length} câu cần ôn lại`, icon: CheckCircle2, color: "amber" },
          { key: "exams" as const, label: "Đề kiểm tra định kỳ", value: `${evaluation.totalExams} đề`, sub: `${handwritingAttempts.length} bài viết tay đã lưu`, icon: ClipboardCheck, color: "sky" }
        ].map((kpi, i) => (
          <button
            key={i}
            onClick={() => setDetailTab(kpi.key)}
            className="text-left rounded-2xl bg-white border border-slate-200 p-5 shadow-sm hover:border-indigo-400 hover:shadow-md transition"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase">{kpi.label}</span>
              <div className={`w-9 h-9 rounded-xl bg-${kpi.color}-50 text-${kpi.color}-600 flex items-center justify-center`}>
                <kpi.icon className="w-5 h-5" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-slate-900 mt-2">{kpi.value}</div>
            <div className="text-xs text-slate-500 mt-1">{kpi.sub}</div>
          </button>
        ))}
      </div>

      {/* Dynamic Evaluation Comment + 4 Difficulty Level Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
          <h3 className="text-base font-extrabold text-slate-900">Năng lực theo 4 cấp độ (Dễ → Rất khó)</h3>
          <div className="space-y-3.5">
            {evaluation.difficultyStats.map((ds) => (
              <div key={ds.difficulty}>
                <div className="flex items-center justify-between text-xs font-bold mb-1">
                  <span className="text-slate-700">
                    Mức {ds.difficulty}: {ds.label}
                  </span>
                  <span className="text-slate-600">
                    {ds.attempts > 0 ? `${ds.accuracy}% (${ds.correct}/${ds.attempts} câu)` : "Chưa có dữ liệu"}
                  </span>
                </div>
                <div className="h-3 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      ds.difficulty === 1
                        ? "bg-emerald-500"
                        : ds.difficulty === 2
                          ? "bg-sky-500"
                          : ds.difficulty === 3
                            ? "bg-amber-500"
                            : "bg-rose-500"
                    }`}
                    style={{ width: `${ds.accuracy}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <div className="rounded-xl bg-indigo-50 border border-indigo-100 p-4 text-xs text-indigo-950 leading-relaxed">
            <strong>Nhận xét tổng quát:</strong> {evaluation.overallComment}
          </div>
        </div>

        <div className="lg:col-span-6 rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
          <h3 className="text-base font-extrabold text-slate-900">Điểm mạnh & Lỗ hổng kiến thức cần ôn ngay</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-2">
              <div className="text-xs font-extrabold text-emerald-700 flex items-center gap-1.5">
                <TrendingUp className="w-4 h-4" /> Điểm mạnh
              </div>
              {evaluation.strengths.length > 0 ? (
                evaluation.strengths.map((s) => (
                  <div key={s.chapterId} className="rounded-xl bg-emerald-50 border border-emerald-100 p-3 text-xs">
                    <div className="font-bold text-emerald-900">{s.title}</div>
                    <div className="text-emerald-700 mt-0.5">{s.note}</div>
                  </div>
                ))
              ) : (
                <div className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl">Chưa đủ dữ liệu điểm mạnh.</div>
              )}
            </div>

            <div className="space-y-2">
              <div className="text-xs font-extrabold text-amber-700 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" /> Cần củng cố ngay
              </div>
              {evaluation.weaknesses.length > 0 ? (
                evaluation.weaknesses.map((w) => (
                  <div key={w.chapterId} className="rounded-xl bg-amber-50 border border-amber-200 p-3 text-xs space-y-2">
                    <div className="font-bold text-amber-950">{w.title}</div>
                    <div className="text-amber-800">{w.note}</div>
                    <button
                      onClick={() => onPracticeWeakness(user.grade, w.chapterId)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-600 text-white font-bold text-[11px] hover:bg-amber-700"
                    >
                      Luyện tập khắc phục <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                ))
              ) : (
                <div className="text-xs text-slate-500 bg-slate-50 p-3 rounded-xl">Chưa phát hiện chương yếu.</div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Drill-down Detail Tabs ("Có tổng là có chi tiết") */}
      <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <h3 className="text-base font-extrabold text-slate-900">Chi tiết lịch sử bài làm, câu sai & bài viết tay</h3>
          <div className="inline-flex rounded-xl bg-slate-100 p-1 text-xs font-bold">
            {[
              { id: "all" as const, label: `Tất cả bài (${userSubs.length})` },
              { id: "exams" as const, label: `Bài kiểm tra (${userSubs.filter((s) => s.mode === "exam").length})` },
              { id: "wrong" as const, label: `Câu làm sai (${wrongAttempts.length})` },
              { id: "handwriting" as const, label: `Bài viết tay (${handwritingAttempts.length})` }
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setDetailTab(t.id)}
                className={`px-3 py-1.5 rounded-lg transition ${
                  detailTab === t.id ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {(detailTab === "all" || detailTab === "exams") && (
          <div className="space-y-3">
            {userSubs
              .filter((s) => detailTab === "all" || s.mode === "exam")
              .map((sub) => {
                const open = expandedSubId === sub.id;
                return (
                  <div key={sub.id} className="rounded-2xl border border-slate-200 overflow-hidden">
                    <button
                      onClick={() => setExpandedSubId(open ? null : sub.id)}
                      className="w-full px-4 py-3.5 bg-slate-50/70 hover:bg-slate-50 flex items-center justify-between gap-3 text-left"
                    >
                      <div>
                        <div className="font-bold text-sm text-slate-900">{sub.title}</div>
                        <div className="text-xs text-slate-500 mt-0.5">
                          Lớp {sub.grade} • {new Date(sub.submittedAt).toLocaleString("vi-VN")} • Đúng {sub.correctCount}/{sub.totalQuestions} câu
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-extrabold">
                          {sub.score10}/10 điểm
                        </span>
                        {open ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                      </div>
                    </button>
                    {open && (
                      <div className="p-4 space-y-3 bg-white border-t border-slate-200">
                        {sub.paperExam && <PaperResultView sub={sub} />}
                        {!sub.paperExam && sub.attempts.map((a, idx) => (
                          <div key={idx} className="rounded-xl border border-slate-100 bg-slate-50/50 p-3 text-xs space-y-1.5">
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-slate-800 flex items-center gap-1.5">
                                {a.isCorrect ? (
                                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                                ) : (
                                  <XCircle className="w-4 h-4 text-rose-500" />
                                )}
                                Câu {idx + 1} • {QUESTION_TYPE_LABELS[a.type]}
                              </span>
                              <span className="font-bold text-slate-700">
                                {a.score}/{a.maxScore}đ
                              </span>
                            </div>
                            <div className="text-slate-800">
                              <MathText text={a.prompt} />
                            </div>
                            <div className="text-emerald-700 font-semibold">
                              Đáp án chuẩn: <MathText text={a.finalAnswerDisplay} />
                            </div>
                            {a.handwritingImages && a.handwritingImages.length > 0 && (
                              <div className="flex flex-wrap gap-2 pt-1">
                                {a.handwritingImages.map((img, i) => (
                                  <img key={i} src={img} alt="Viết tay" className="h-28 rounded-lg border border-slate-200" />
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
          </div>
        )}

        {detailTab === "wrong" && (
          <div className="space-y-3">
            {wrongAttempts.length === 0 ? (
              <p className="text-sm text-slate-500 py-4 text-center">Tuyệt vời! Hiện chưa có câu làm sai nào.</p>
            ) : (
              wrongAttempts.map((a, i) => (
                <div key={i} className="rounded-2xl border border-rose-200 bg-rose-50/40 p-4 space-y-2 text-xs">
                  <div className="font-bold text-rose-800">{a.chapterTitle} • {QUESTION_TYPE_LABELS[a.type]}</div>
                  <div className="text-sm font-semibold text-slate-900">
                    <MathText text={a.prompt} />
                  </div>
                  <div className="text-emerald-800 font-bold">
                    Đáp án đúng: <MathText text={a.finalAnswerDisplay} />
                  </div>
                  <div className="text-slate-700">
                    {a.solutionSteps.map((s, idx) => (
                      <div key={idx}>• <MathText text={s} /></div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {detailTab === "handwriting" && (
          <div className="space-y-3">
            {handwritingAttempts.length === 0 ? (
              <div className="text-center py-8 text-slate-500 text-sm space-y-2">
                <ImageIcon className="w-8 h-8 mx-auto text-slate-300" />
                <p>Chưa có bài viết tay nào được nộp. Hãy thử làm bài tập dạng "Bài viết tay" hoặc đề kiểm tra định kỳ!</p>
              </div>
            ) : (
              handwritingAttempts.map((a, i) => (
                <div key={i} className="rounded-2xl border border-slate-200 p-4 space-y-2">
                  <div className="text-xs font-bold text-indigo-700">{a.chapterTitle} • {a.score}/{a.maxScore} điểm</div>
                  <div className="text-sm font-semibold"><MathText text={a.prompt} /></div>
                  <div className="flex flex-wrap gap-3">
                    {a.handwritingImages?.map((img, idx) => (
                      <img key={idx} src={img} alt="Bài viết tay" className="h-44 rounded-xl border border-slate-200 shadow-sm" />
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
};
