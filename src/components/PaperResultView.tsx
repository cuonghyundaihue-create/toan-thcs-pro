import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import type { SubmissionRecord } from "../types";
import { formatClock, questionScore } from "../engine/paperExam";
import { MathText } from "./MathText";
import { PaperViewer } from "./PaperImages";

export const fmt = (n: number) => String(Math.round(n * 100) / 100).replace(".", ",");
export const fmtDate = (iso: string) => {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, "0");
  return p(d.getHours()) + ":" + p(d.getMinutes()) + " · " + p(d.getDate()) + "/" + p(d.getMonth() + 1) + "/" + d.getFullYear();
};

export function gradingLabel(sub: SubmissionRecord): string {
  const p = sub.paperExam;
  if (!p) return "";
  if (p.gradingMode === "offline") return "Chấm ngoại tuyến theo barem";
  return "AI chấm (" + (p.provider === "openai" ? "OpenAI" : "Gemini") + ")";
}

export const PaperResultView: React.FC<{ sub: SubmissionRecord }> = ({ sub }) => {
  const p = sub.paperExam;
  if (!p) return null;
  return (
    <div className="space-y-4" data-testid="paper-result">
      <div className="rounded-2xl bg-indigo-600 text-white p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-xl font-extrabold">{sub.title}</h3>
          <p className="text-sm text-indigo-100 mt-1">{fmtDate(sub.submittedAt)} · {gradingLabel(sub)}</p>
          <p className="text-sm text-indigo-100 mt-1">Thời gian làm bài {formatClock(sub.durationSeconds)} · {p.images.length} trang ảnh · {sub.correctCount}/{sub.totalQuestions} câu đạt đủ điểm</p>
        </div>
        <div className="rounded-2xl bg-white text-indigo-700 px-5 py-3 text-center" data-testid="saved-score">
          <div className="text-3xl font-extrabold">{fmt(sub.score10)}<span className="text-lg">/10</span></div>
          <div className="text-xs font-bold">Điểm bài thi</div>
        </div>
      </div>
      {p.comment && <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-4 text-sm text-slate-800"><strong>Nhận xét chung: </strong><MathText text={p.comment} /></div>}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <div className="lg:sticky lg:top-4"><PaperViewer images={p.images} /></div>
        <div className="space-y-3 min-w-0">
          {p.exam.questions.map((q, i) => {
            const g = p.grades[q.id];
            const score = questionScore(q, g);
            return (
              <article key={q.id} className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                <div className="flex justify-between gap-2">
                  <h4 className="font-extrabold text-slate-900">Câu {i + 1}</h4>
                  <span className={"text-sm font-extrabold " + (score === q.points ? "text-emerald-700" : "text-rose-700")}>{fmt(score)}/{fmt(q.points)} điểm</span>
                </div>
                <div className="text-sm leading-relaxed overflow-x-auto"><MathText text={q.prompt} /></div>
                <ul className="space-y-2">
                  {q.rubric.map((c) => {
                    const ok = Boolean(g?.awarded.includes(c.id));
                    return (
                      <li key={c.id} className="flex gap-2 text-sm">
                        {ok ? <CheckCircle2 aria-label="Đạt" className="w-4 h-4 mt-1 shrink-0 text-emerald-600" /> : <XCircle aria-label="Chưa đạt" className="w-4 h-4 mt-1 shrink-0 text-rose-500" />}
                        <div className="flex-1 min-w-0 overflow-x-auto"><MathText text={c.label} /></div>
                        <span className="text-xs font-bold whitespace-nowrap mt-0.5">{ok ? fmt(c.points) : "0"}/{fmt(c.points)}</span>
                      </li>
                    );
                  })}
                </ul>
                {g?.transcription && <div className="text-sm rounded-lg bg-slate-50 p-3"><strong>Nội dung AI đọc được: </strong><MathText text={g.transcription} /></div>}
                {g?.errorStep && <div className="text-sm rounded-lg bg-rose-50 p-3 text-rose-800"><strong>Bước cần sửa: </strong><MathText text={g.errorStep} /></div>}
                {g?.comment && <div className="text-sm rounded-lg bg-amber-50 p-3 text-slate-800"><strong>Góp ý: </strong><MathText text={g.comment} /></div>}
                <div className="text-sm border-t border-slate-100 pt-2"><strong>Đáp án: </strong><MathText text={q.answer} /></div>
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );
};
