import React from "react";
import type { SubmissionRecord } from "../types";
import { fmt, fmtDate, gradingLabel, PaperResultView } from "./PaperResultView";
import { MathText } from "./MathText";

export const PaperReportSection: React.FC<{ submissions: SubmissionRecord[]; printable?: boolean }> = ({ submissions, printable }) => {
  const list = submissions.filter((s) => s.paperExam);
  if (!list.length) return null;
  const average = list.reduce((n, s) => n + s.score10, 0) / list.length;

  if (printable) {
    return (
      <section>
        <h2>Bài thi trên giấy ({list.length} bài · trung bình {fmt(average)}/10)</h2>
        {list.map((s) => {
          const p = s.paperExam!;
          return (
            <div key={s.id} style={{ marginBottom: 12 }}>
              <p className="pr-headline"><strong>{s.title}</strong> — {fmt(s.score10)}/10 · {fmtDate(s.submittedAt)} · {gradingLabel(s)}</p>
              <table>
                <thead><tr><th>Câu</th><th>Điểm</th><th>Nhận xét</th></tr></thead>
                <tbody>
                  {s.attempts.map((a, i) => (
                    <tr key={a.questionId}>
                      <td>Câu {i + 1}</td>
                      <td>{fmt(a.score)}/{fmt(a.maxScore)}</td>
                      <td><MathText text={a.feedback} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {p.comment && <p>Nhận xét chung: <MathText text={p.comment} /></p>}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: 8 }}>
                {p.images.map((im, i) => (
                  <img key={i} src={im} alt={"Ảnh bài làm trang " + (i + 1)}
                    style={{ width: "48%", maxHeight: 360, objectFit: "contain", breakInside: "avoid", border: "1px solid #cbd5e1" }} />
                ))}
              </div>
            </div>
          );
        })}
      </section>
    );
  }

  return (
    <section className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-3" data-testid="paper-report">
      <div>
        <h3 className="text-base font-extrabold text-slate-900">Bài thi trên giấy ({list.length} bài)</h3>
        <p className="text-sm text-slate-500 mt-1">Điểm trung bình trong kỳ: <strong className="text-indigo-700">{fmt(average)}/10</strong>. Mở từng bài để xem ảnh và bảng điểm.</p>
      </div>
      {list.map((s) => <PaperDisclosure key={s.id} sub={s} />)}
    </section>
  );
};

export const PaperDisclosure: React.FC<{ sub: SubmissionRecord }> = ({ sub }) => {
  const [open, setOpen] = React.useState(false);
  if (!sub.paperExam) return null;
  return (
    <details className="rounded-xl border border-slate-200 p-3" onToggle={(e) => setOpen((e.currentTarget as HTMLDetailsElement).open)}>
      <summary className="cursor-pointer text-sm font-bold text-slate-800">
        {sub.title} · <span className="text-indigo-700">{fmt(sub.score10)}/10</span>
        <span className="block text-xs font-normal text-slate-500 mt-1">{fmtDate(sub.submittedAt)} · {gradingLabel(sub)} · {sub.paperExam.images.length} trang ảnh</span>
      </summary>
      {open && <div className="mt-3"><PaperResultView sub={sub} /></div>}
    </details>
  );
};
