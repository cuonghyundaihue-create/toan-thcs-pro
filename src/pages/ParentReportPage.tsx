import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal, flushSync } from "react-dom";
import { ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Download, FileText, Printer, Users } from "lucide-react";
import { Grade, SubmissionRecord, UserProfile } from "../types";
import { MathText } from "../components/MathText";
import { PaperDisclosure, PaperReportSection } from "../components/PaperReportSection";
import {
  buildParentReport, ChapterStatus, formatDay, formatDuration, localDay,
  ParentReport, ReportItem, ReportPeriod
} from "../engine/parentReport";

const num = (n: number) => String(Math.round(n * 100) / 100).replace(".", ",");
const pct = (n: number | null) => (n === null ? "—" : n + "%");
const dateTime = (iso: string) => {
  const d = new Date(iso);
  return formatDay(d) + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0");
};
const STATUS: Record<ChapterStatus, { label: string; cls: string }> = {
  strong: { label: "Làm tốt", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" },
  weak: { label: "Cần hỗ trợ", cls: "bg-rose-50 text-rose-700 border-rose-200" },
  developing: { label: "Khá", cls: "bg-amber-50 text-amber-700 border-amber-200" },
  insufficient: { label: "Chưa đủ dữ liệu", cls: "bg-slate-50 text-slate-600 border-slate-200" }
};

function answerText(i: ReportItem): string {
  const a = i.attempt;
  if (a.userAnswerText && a.userAnswerText.trim()) return a.userAnswerText;
  if (a.selectedOptionIndex !== undefined) return "Phương án " + String.fromCharCode(65 + a.selectedOptionIndex);
  if (a.handwritingImages?.length) return "Bài làm viết tay";
  return "Chưa trả lời";
}

function Chart({ report, metric = "time" }: { report: ParentReport; metric?: "time" | "questions" }) {
  const values = report.days.map((d) => metric === "time" ? d.seconds / 60 : d.questions);
  const max = Math.max(1, ...values);
  const w = 900, h = 230, left = 42, right = 12, top = 22, bottom = 45;
  const plotH = h - top - bottom;
  const step = (w - left - right) / report.days.length;
  const barW = Math.min(54, step * 0.62);
  const unit = metric === "time" ? "phút" : "câu";
  return (
    <svg viewBox={"0 0 " + w + " " + h} className="w-full h-auto block" role="img"
      aria-label={metric === "time" ? "Biểu đồ thời gian học theo ngày" : "Biểu đồ số câu đã làm theo ngày"}>
      {[0, 0.5, 1].map((t) => {
        const y = top + plotH * (1 - t);
        return <g key={t}>
          <line x1={left} x2={w - right} y1={y} y2={y} stroke="#e2e8f0" />
          <text x={left - 8} y={y + 4} textAnchor="end" fontSize="12" fill="#64748b">{num(Math.round(max * t * 10) / 10)}</text>
        </g>;
      })}
      {report.days.map((d, i) => {
        const v = values[i];
        const bh = (v / max) * plotH;
        const x = left + step * i + (step - barW) / 2;
        const last = report.days.length - 1;
        const show = report.period === "week" || i === 0 || i === last || ((i + 1) % 5 === 0 && last - i >= 3);
        return <g key={d.key}>
          <rect x={x} y={top + plotH - bh} width={barW} height={bh} rx={3} fill={d.future ? "#e2e8f0" : "#4f46e5"}>
            <title>{d.weekday + ", " + d.label + ": " + num(v) + " " + unit}</title>
          </rect>
          {v > 0 && report.period === "week" && (
            <text x={x + barW / 2} y={top + plotH - bh - 6} textAnchor="middle" fontSize="12" fontWeight="700" fill="#3730a3">{num(Math.round(v * 10) / 10)}</text>
          )}
          {show && <text x={x + barW / 2} y={h - bottom + 19} textAnchor="middle" fontSize="12" fill="#475569">
            {report.period === "week" ? d.weekday + " " + d.label : d.label}
          </text>}
        </g>;
      })}
    </svg>
  );
}

type Detail =
  | { kind: "submissions"; title: string; filter?: "exam" | "practice"; day?: string }
  | { kind: "items"; title: string; filter: "all" | "correct" | "incorrect"; chapterId?: string; day?: string };

function ChapterTable({ report, onSelect }: { report: ParentReport; onSelect?: (id: string, title: string) => void }) {
  if (!report.chapters.length) return <p className="text-sm text-slate-500 py-4">Chưa có câu trả lời trong kỳ này.</p>;
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-left">
        <thead>
          <tr className="border-b border-slate-200 text-xs text-slate-500">
            <th className="py-2.5 pr-3 font-bold">Chương</th>
            <th className="py-2.5 px-2 font-bold text-center">Số câu</th>
            <th className="py-2.5 px-2 font-bold text-center">Đúng</th>
            <th className="py-2.5 px-2 font-bold text-center">Tỉ lệ đúng</th>
            <th className="py-2.5 px-2 font-bold text-center">Kỳ trước</th>
            <th className="py-2.5 pl-2 font-bold">Đánh giá</th>
          </tr>
        </thead>
        <tbody>
          {report.chapters.map((c) => (
            <tr key={c.chapterId} className="border-b border-slate-100 last:border-0">
              <td className="py-3 pr-3">
                {onSelect ? (
                  <button type="button" onClick={() => onSelect(c.chapterId, c.chapterTitle)} className="text-left font-semibold text-indigo-700 hover:underline">
                    {c.chapterTitle}
                  </button>
                ) : <span className="font-semibold">{c.chapterTitle}</span>}
                <div className="text-xs text-slate-500">Lớp {c.grade}</div>
              </td>
              <td className="py-3 px-2 text-center">{c.questions}</td>
              <td className="py-3 px-2 text-center">{c.correct}</td>
              <td className="py-3 px-2 text-center font-bold">{c.accuracy}%</td>
              <td className="py-3 px-2 text-center text-slate-500">{pct(c.previousAccuracy)}</td>
              <td className="py-3 pl-2"><span className={"inline-block whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-bold " + STATUS[c.status].cls}>{STATUS[c.status].label}</span></td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t-2 border-slate-200 font-extrabold">
            <td className="py-2.5 pr-3">Tổng cộng</td>
            <td className="py-2.5 px-2 text-center">{report.summary.questions}</td>
            <td className="py-2.5 px-2 text-center">{report.summary.correct}</td>
            <td className="py-2.5 px-2 text-center">{pct(report.summary.accuracy)}</td>
            <td className="py-2.5 px-2 text-center">{pct(report.previous.accuracy)}</td>
            <td />
          </tr>
        </tfoot>
      </table>
    </div>
  );
}

function PrintableReport({ report, user, note, includeDetails, createdAt }: {
  report: ParentReport; user: UserProfile; note: string; includeDetails: boolean; createdAt: Date;
}) {
  const s = report.summary;
  return (
    <div className="printable-report">
      <header className="pr-header">
        <div className="pr-brand">BÁO CÁO HỌC TẬP DÀNH CHO PHỤ HUYNH</div>
        <h1>Báo cáo {report.period === "week" ? "tuần" : "tháng"}: {report.range.label}</h1>
        <p>Học sinh: <strong>{user.fullName}</strong> · Lớp hiện tại: <strong>{user.grade}</strong> · Ngày xuất: {formatDay(createdAt)}</p>
      </header>
      <p className="pr-headline">{report.headline}</p>
      <table>
        <thead><tr><th>Chỉ số</th><th>Kỳ này</th><th>Kỳ trước ({report.previousRange.label})</th></tr></thead>
        <tbody>
          <tr><td>Số bài đã nộp</td><td>{s.submissions} ({s.practice} luyện tập, {s.exams} kiểm tra)</td><td>{report.previous.submissions}</td></tr>
          <tr><td>Số ngày có nộp bài</td><td>{s.activeDays}</td><td>{report.previous.activeDays}</td></tr>
          <tr><td>Thời gian làm bài</td><td>{formatDuration(s.seconds)}</td><td>{formatDuration(report.previous.seconds)}</td></tr>
          <tr><td>Câu làm đúng / tổng số câu</td><td>{s.correct}/{s.questions} ({pct(s.accuracy)})</td><td>{report.previous.correct}/{report.previous.questions} ({pct(report.previous.accuracy)})</td></tr>
          <tr><td>Điểm quy đổi thang 10</td><td>{s.averageScore10 === null ? "—" : num(s.averageScore10)}</td><td>{report.previous.averageScore10 === null ? "—" : num(report.previous.averageScore10)}</td></tr>
          <tr><td>XP từ các bài đã nộp</td><td>{s.xp}</td><td>{report.previous.xp}</td></tr>
          <tr><td>Ngày đạt mục tiêu {user.dailyGoalMinutes} phút</td><td>{s.goalDays}</td><td>{report.previous.goalDays}</td></tr>
        </tbody>
      </table>
      <section className="pr-keep"><h2>Thời gian làm bài theo ngày (phút)</h2><Chart report={report} /></section>
      <section>
        <h2>Kết quả theo chương</h2>
        {report.chapters.length ? (
          <table>
            <thead><tr><th>Chương</th><th>Lớp</th><th>Số câu</th><th>Đúng</th><th>Tỉ lệ đúng</th><th>Đánh giá</th></tr></thead>
            <tbody>
              {report.chapters.map((c) => <tr key={c.chapterId}>
                <td>{c.chapterTitle}</td><td>{c.grade}</td><td>{c.questions}</td><td>{c.correct}</td><td>{c.accuracy}%</td><td>{STATUS[c.status].label}</td>
              </tr>)}
            </tbody>
            <tfoot><tr><th>Tổng cộng</th><th></th><th>{s.questions}</th><th>{s.correct}</th><th>{pct(s.accuracy)}</th><th></th></tr></tfoot>
          </table>
        ) : <p>Chưa có dữ liệu.</p>}
      </section>
      <PaperReportSection submissions={report.submissions} printable />
      <section className="pr-keep">
        <h2>Gợi ý đồng hành cùng học sinh</h2>
        <ul>{report.recommendations.map((r, i) => <li key={i}>{r}</li>)}</ul>
      </section>
      {note.trim() && <section className="pr-keep"><h2>Ghi chú của phụ huynh</h2><p style={{ whiteSpace: "pre-wrap" }}>{note}</p></section>}
      {includeDetails && report.submissions.length > 0 && (
        <section>
          <h2>Danh sách bài đã nộp ({report.submissions.length})</h2>
          <table>
            <thead><tr><th>Ngày nộp</th><th>Bài làm</th><th>Đúng / tổng</th><th>Điểm</th><th>Thời gian</th></tr></thead>
            <tbody>{report.submissions.map((sub) => (
              <tr key={sub.id}>
                <td>{dateTime(sub.submittedAt)}</td><td>{sub.title}</td>
                <td>{(sub.attempts || []).filter((a) => a.isCorrect).length}/{(sub.attempts || []).length}</td>
                <td>{num((sub.attempts || []).reduce((n, a) => n + a.score, 0))}/{num((sub.attempts || []).reduce((n, a) => n + a.maxScore, 0))}</td>
                <td>{formatDuration(sub.durationSeconds)}</td>
              </tr>
            ))}</tbody>
          </table>
        </section>
      )}
      {includeDetails && report.incorrectItems.length > 0 && (
        <section>
          <h2>Các câu chưa đúng ({report.incorrectItems.length})</h2>
          {report.incorrectItems.map((item, idx) => (
            <div className="pr-question" key={idx}>
              <p><strong>{idx + 1}. </strong><MathText text={item.attempt.prompt} /></p>
              <p>Học sinh trả lời: <MathText text={answerText(item)} /> · Đáp án: <MathText text={item.attempt.finalAnswerDisplay} /></p>
              {item.attempt.mistakeNote && <p>Lưu ý: <MathText text={item.attempt.mistakeNote} /></p>}
            </div>
          ))}
        </section>
      )}
      <footer className="pr-footer">
        Báo cáo chỉ tổng hợp các bài đã nộp trên máy này, gồm tất cả các lớp. Thời gian là thời gian làm bài đã ghi nhận.
        Điểm quy đổi = tổng điểm đạt được / tổng điểm tối đa × 10.
        Đánh giá chương cần ít nhất 3 câu: từ 80% là làm tốt, dưới 60% là cần hỗ trợ.
        {report.offset === 0 ? " Kỳ hiện tại chưa kết thúc; cột kỳ trước tính trên toàn bộ kỳ trước." : ""}
      </footer>
    </div>
  );
}

interface Props {
  user: UserProfile;
  submissions: SubmissionRecord[];
  onPractice: (grade: Grade, chapterId: string) => void;
}

export const ParentReportPage: React.FC<Props> = ({ user, submissions, onPractice }) => {
  const [period, setPeriod] = useState<ReportPeriod>("week");
  const [offset, setOffset] = useState(0);
  const [now, setNow] = useState(() => new Date());
  const [metric, setMetric] = useState<"time" | "questions">("time");
  const [detail, setDetail] = useState<Detail | null>(null);
  const [groupChapter, setGroupChapter] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [note, setNote] = useState("");
  const [includeDetails, setIncludeDetails] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const busyRef = useRef(false);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 60000);
    return () => window.clearInterval(timer);
  }, []);

  const report = useMemo(() => buildParentReport(user, submissions, period, offset, now), [user, submissions, period, offset, now]);
  const s = report.summary;

  const changePeriod = (p: ReportPeriod, o: number) => {
    setPeriod(p);
    setOffset(Math.min(0, o));
    setDetail(null);
    setMessage(null);
    setNow(new Date());
  };

  const openDetail = (d: Detail) => {
    setDetail(d);
    setGroupChapter(null);
    setSearch("");
    window.setTimeout(() => detailRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 0);
  };

  const exportReport = async (action: "pdf" | "print") => {
    if (busyRef.current) return;
    busyRef.current = true;
    flushSync(() => {
      setBusy(true);
      setMessage(null);
      setNow(new Date());
    });
    try {
      await document.fonts?.ready;
      await new Promise<void>((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())));
      if (window.mathApp?.exportReport) {
        const filename = "Bao-cao-hoc-tap-" + localDay(report.range.start) + "-" + localDay(report.range.lastDay) + ".pdf";
        const result = await window.mathApp.exportReport(action, filename);
        if (result.canceled) setMessage({ ok: true, text: action === "pdf" ? "Đã hủy lưu tệp PDF." : "Đã hủy in báo cáo." });
        else if (!result.ok) setMessage({ ok: false, text: result.error || "Không thể xuất báo cáo. Vui lòng thử lại." });
        else setMessage({ ok: true, text: action === "pdf" ? "Đã lưu báo cáo PDF thành công." : "Đã gửi báo cáo tới máy in." });
      } else if (!window.mathApp) {
        window.print();
      } else {
        setMessage({ ok: false, text: "Phiên bản ứng dụng đang chạy chưa hỗ trợ xuất báo cáo. Vui lòng cập nhật ứng dụng." });
      }
    } catch {
      setMessage({ ok: false, text: "Không thể xuất báo cáo. Vui lòng thử lại." });
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  const diff = (cur: number, prev: number, suffix = "") => {
    const d = cur - prev;
    if (d === 0) return "Bằng kỳ trước";
    return (d > 0 ? "+" : "−") + num(Math.abs(d)) + suffix + " so với kỳ trước";
  };

  const cards: { label: string; value: string; sub: string; detail: Detail }[] = [
    { label: "Bài đã nộp", value: String(s.submissions), sub: diff(s.submissions, report.previous.submissions), detail: { kind: "submissions", title: "Tất cả bài đã nộp" } },
    { label: "Thời gian làm bài", value: formatDuration(s.seconds), sub: s.activeDays + " ngày có nộp bài · " + s.goalDays + " ngày đạt mục tiêu", detail: { kind: "submissions", title: "Thời gian của từng bài đã nộp" } },
    { label: "Câu làm đúng", value: s.correct + "/" + s.questions, sub: "Tỉ lệ đúng: " + pct(s.accuracy), detail: { kind: "items", title: "Tất cả câu đã làm", filter: "all" } },
    { label: "Câu chưa đúng", value: String(s.incorrect), sub: diff(s.incorrect, report.previous.incorrect, " câu"), detail: { kind: "items", title: "Các câu chưa đúng", filter: "incorrect" } },
    { label: "Điểm quy đổi", value: s.averageScore10 === null ? "—" : num(s.averageScore10) + "/10", sub: num(s.points) + "/" + num(s.maxPoints) + " điểm", detail: { kind: "submissions", title: "Điểm của từng bài đã nộp" } },
    { label: "XP từ bài đã nộp", value: String(s.xp), sub: diff(s.xp, report.previous.xp, " XP"), detail: { kind: "submissions", title: "XP từ các bài đã nộp" } }
  ];

  const normalize = (v: string) => v.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
  const q = normalize(search.trim());

  const detailSubs = detail?.kind === "submissions"
    ? report.submissions.filter((sub) =>
        (!detail.filter || sub.mode === detail.filter) &&
        (!detail.day || localDay(new Date(sub.submittedAt)) === detail.day) &&
        (!q || normalize(sub.title).includes(q)))
    : [];
  const detailItems = detail?.kind === "items"
    ? report.items.filter((i) =>
        (detail.filter === "all" || (detail.filter === "correct" ? i.attempt.isCorrect : !i.attempt.isCorrect)) &&
        (!detail.chapterId || i.attempt.chapterId === detail.chapterId) &&
        (!detail.day || localDay(new Date(i.submittedAt)) === detail.day) &&
        (!q || normalize(i.attempt.prompt + " " + i.attempt.chapterTitle).includes(q)))
    : [];

  const groups = new Map<string, { title: string; grade: Grade; count: number }>();
  for (const i of detailItems) {
    const g = groups.get(i.attempt.chapterId) || { title: i.attempt.chapterTitle, grade: i.attempt.grade, count: 0 };
    g.count++;
    groups.set(i.attempt.chapterId, g);
  }
  const showGroups = detail?.kind === "items" && !detail.chapterId && !groupChapter;
  const visibleItems = groupChapter ? detailItems.filter((i) => i.attempt.chapterId === groupChapter) : detailItems;

  return (
    <div className="space-y-5">
      <div className="rounded-3xl bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-700 text-white p-6 shadow-lg flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center shrink-0"><Users className="w-6 h-6" /></div>
          <div className="min-w-0">
            <h2 className="text-2xl font-extrabold">Báo cáo cho phụ huynh</h2>
            <p className="text-sm text-indigo-100 mt-1 break-words">{user.fullName} · Lớp {user.grade} · Dữ liệu chỉ lưu trên máy này</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button type="button" disabled={busy} onClick={() => exportReport("pdf")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-indigo-700 hover:bg-indigo-50 text-sm font-extrabold disabled:opacity-60">
            <Download className="w-4 h-4" /> Xuất PDF
          </button>
          <button type="button" disabled={busy} onClick={() => exportReport("print")}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 border border-white/30 text-white hover:bg-white/25 text-sm font-bold disabled:opacity-60">
            <Printer className="w-4 h-4" /> In báo cáo
          </button>
        </div>
      </div>

      {message && <div role="status" className={"rounded-xl border px-4 py-3 text-sm font-semibold " + (message.ok ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-rose-50 border-rose-200 text-rose-800")}>{message.text}</div>}

      <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-xl bg-slate-100 p-1">
          {(["week", "month"] as const).map((p) => (
            <button key={p} type="button" aria-pressed={period === p} onClick={() => changePeriod(p, 0)}
              className={"px-4 py-2 rounded-lg text-sm font-bold " + (period === p ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600")}>
              {p === "week" ? "Theo tuần" : "Theo tháng"}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" aria-label="Kỳ trước" onClick={() => changePeriod(period, offset - 1)} className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50"><ChevronLeft className="w-4 h-4" /></button>
          <span className="text-sm font-extrabold text-slate-800 px-1" data-testid="report-range">{report.range.label}</span>
          <button type="button" aria-label="Kỳ sau" disabled={offset >= 0} onClick={() => changePeriod(period, offset + 1)} className="p-2 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40"><ChevronRight className="w-4 h-4" /></button>
          {offset !== 0 && <button type="button" onClick={() => changePeriod(period, 0)} className="px-3 py-2 rounded-lg text-xs font-bold text-indigo-700 bg-indigo-50">{period === "week" ? "Tuần này" : "Tháng này"}</button>}
        </div>
      </div>

      <div className="rounded-2xl bg-indigo-50 border border-indigo-100 px-5 py-4">
        <p className="text-sm font-semibold text-indigo-950 leading-relaxed">{report.headline}</p>
        {offset === 0 && <p className="text-xs text-indigo-700 mt-1">Kỳ hiện tại chưa kết thúc. Số liệu so sánh với toàn bộ kỳ trước ({report.previousRange.label}).</p>}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {cards.map((c) => (
          <button key={c.label} type="button" onClick={() => openDetail(c.detail)}
            className="text-left rounded-2xl bg-white border border-slate-200 p-4 shadow-sm hover:border-indigo-300 hover:shadow-md transition min-w-0">
            <div className="text-xs font-bold text-slate-500">{c.label}</div>
            <div className="text-xl font-extrabold text-slate-900 mt-1 break-words">{c.value}</div>
            <div className="text-xs text-slate-500 mt-1">{c.sub}</div>
            <div className="text-[11px] font-bold text-indigo-600 mt-2">Xem chi tiết ›</div>
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="text-base font-extrabold text-slate-900">{metric === "time" ? "Thời gian làm bài theo ngày (phút)" : "Số câu đã làm theo ngày"}</h3>
          <div className="flex gap-2">
            <button type="button" aria-pressed={metric === "time"} onClick={() => setMetric("time")} className={"px-3 py-1.5 rounded-lg text-xs font-bold " + (metric === "time" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600")}>Thời gian</button>
            <button type="button" aria-pressed={metric === "questions"} onClick={() => setMetric("questions")} className={"px-3 py-1.5 rounded-lg text-xs font-bold " + (metric === "questions" ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600")}>Số câu</button>
          </div>
        </div>
        <Chart report={report} metric={metric} />
        <details className="mt-3">
          <summary className="cursor-pointer text-sm font-bold text-indigo-700">Xem bảng số liệu từng ngày</summary>
          <div className="overflow-x-auto mt-3">
            <table className="w-full text-sm">
              <thead><tr className="text-xs text-slate-500 border-b border-slate-200">
                <th className="text-left py-2">Ngày</th><th className="py-2">Bài nộp</th><th className="py-2">Thời gian</th><th className="py-2">Câu đúng</th><th className="py-2">XP</th>
              </tr></thead>
              <tbody>
                {report.days.map((d) => (
                  <tr key={d.key} className={"border-b border-slate-100 text-center " + (d.future ? "text-slate-400" : "text-slate-700")}>
                    <td className="text-left py-2">
                      <button type="button" disabled={d.submissions === 0} onClick={() => openDetail({ kind: "submissions", title: "Bài đã nộp ngày " + d.label, day: d.key })}
                        className="font-semibold enabled:text-indigo-700 enabled:hover:underline">{d.weekday}, {d.label}</button>
                    </td>
                    <td>{d.submissions}</td><td>{formatDuration(d.seconds)}</td><td>{d.correct}/{d.questions}</td><td>{d.xp}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot><tr className="font-extrabold text-center">
                <td className="text-left py-2">Tổng cộng</td><td>{s.submissions}</td><td>{formatDuration(s.seconds)}</td><td>{s.correct}/{s.questions}</td><td>{s.xp}</td>
              </tr></tfoot>
            </table>
          </div>
        </details>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {([
          { title: "Chương làm tốt", list: report.strengths, empty: "Chưa có chương nào đạt từ 80% câu đúng với ít nhất 3 câu." },
          { title: "Chương cần hỗ trợ", list: report.weaknesses, empty: "Chưa ghi nhận chương nào dưới 60% câu đúng với ít nhất 3 câu." }
        ]).map((group, idx) => (
          <div key={group.title} className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
            <h3 className={"text-base font-extrabold mb-3 " + (idx === 0 ? "text-emerald-700" : "text-rose-700")}>{group.title}</h3>
            {group.list.length === 0 ? <p className="text-sm text-slate-500">{group.empty}</p> :
              <div className="space-y-2">
                {group.list.map((c) => (
                  <div key={c.chapterId} className="rounded-xl bg-slate-50 border border-slate-100 p-3 flex flex-wrap items-center justify-between gap-2">
                    <button type="button" className="text-left min-w-0 flex-1" onClick={() => openDetail({ kind: "items", title: c.chapterTitle, filter: "all", chapterId: c.chapterId })}>
                      <div className="text-sm font-bold text-slate-800">{c.chapterTitle}</div>
                      <div className="text-xs text-slate-500 mt-0.5">Lớp {c.grade} · {c.correct}/{c.questions} câu đúng · {c.accuracy}%</div>
                    </button>
                    <button type="button" onClick={() => onPractice(c.grade, c.chapterId)} className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700 hover:text-indigo-900">
                      Luyện tập <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>}
          </div>
        ))}
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
        <h3 className="text-base font-extrabold text-slate-900 mb-3">Kết quả theo chương</h3>
        <ChapterTable report={report} onSelect={(id, title) => openDetail({ kind: "items", title, filter: "all", chapterId: id })} />
        <p className="text-xs text-slate-500 mt-3">Đánh giá khi chương có ít nhất 3 câu: từ 80% câu đúng là làm tốt; từ 60% đến dưới 80% là khá; dưới 60% là cần hỗ trợ.</p>
      </div>

      <PaperReportSection submissions={report.submissions} />

      <div ref={detailRef} className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm scroll-mt-4" data-testid="report-detail">
        {!detail ? (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2"><FileText className="w-5 h-5 text-indigo-600" /> Chi tiết bài làm</h3>
              <p className="text-sm text-slate-500 mt-1">Bấm vào một chỉ số, một ngày hoặc một chương để xem chi tiết.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => openDetail({ kind: "submissions", title: "Bài luyện tập", filter: "practice" })} className="px-3 py-2 rounded-lg bg-slate-100 text-xs font-bold text-slate-700">{s.practice} bài luyện tập</button>
              <button type="button" onClick={() => openDetail({ kind: "submissions", title: "Bài kiểm tra", filter: "exam" })} className="px-3 py-2 rounded-lg bg-slate-100 text-xs font-bold text-slate-700">{s.exams} bài kiểm tra</button>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-extrabold text-slate-900">{detail.title}</h3>
              <button type="button" onClick={() => setDetail(null)} className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-600">Đóng chi tiết</button>
            </div>
            <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Tìm trong chi tiết"
              placeholder="Tìm kiếm, có thể gõ không dấu…" className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400" />
            {detail.kind === "submissions" && <>
              <p className="text-xs text-slate-500">{detailSubs.length} bài · {formatDuration(detailSubs.reduce((n, x) => n + x.durationSeconds, 0))} · {detailSubs.reduce((n, x) => n + x.xpEarned, 0)} XP</p>
              {detailSubs.map((sub) => {
                const at = sub.attempts || [];
                return <details key={sub.id} className="rounded-xl border border-slate-200 p-3">
                  <summary className="cursor-pointer text-sm">
                    <span className="font-bold text-slate-800">{sub.title}</span>
                    <span className="block text-xs text-slate-500 mt-1">{dateTime(sub.submittedAt)} · {sub.mode === "exam" ? "Kiểm tra" : "Luyện tập"} · {at.filter((a) => a.isCorrect).length}/{at.length} câu đúng · {num(at.reduce((n, a) => n + a.score, 0))}/{num(at.reduce((n, a) => n + a.maxScore, 0))} điểm · {formatDuration(sub.durationSeconds)} · {sub.xpEarned} XP</span>
                  </summary>
                  <div className="mt-3 space-y-2">
                    {sub.paperExam && <PaperDisclosure sub={sub} />}
                    {at.map((a, i) => <ItemView key={i} item={{ submissionId: sub.id, submittedAt: sub.submittedAt, attempt: a }} />)}
                  </div>
                </details>;
              })}
              {!detailSubs.length && <p className="text-sm text-slate-500">Không có bài nào phù hợp.</p>}
            </>}
            {detail.kind === "items" && <>
              <p className="text-xs text-slate-500">{detailItems.length} câu</p>
              {showGroups ? [...groups.entries()].sort((a, b) => b[1].count - a[1].count).map(([id, g]) => (
                <button type="button" key={id} onClick={() => setGroupChapter(id)}
                  className="w-full flex items-center justify-between gap-3 rounded-xl border border-slate-200 p-3 text-left hover:bg-indigo-50">
                  <span className="text-sm font-bold text-slate-800">{g.title} <span className="font-normal text-slate-500">· Lớp {g.grade}</span></span>
                  <span className="text-xs font-bold text-indigo-700 whitespace-nowrap">{g.count} câu · {Math.round(g.count / detailItems.length * 100)}% ›</span>
                </button>
              )) : <>
                {groupChapter && <button type="button" onClick={() => setGroupChapter(null)} className="inline-flex items-center gap-1 text-xs font-bold text-indigo-700"><ArrowLeft className="w-3.5 h-3.5" /> Quay lại danh sách chương</button>}
                {visibleItems.map((item, i) => <ItemView key={i} item={item} />)}
              </>}
              {!detailItems.length && <p className="text-sm text-slate-500">Không có câu nào phù hợp.</p>}
            </>}
          </div>
        )}
      </div>

      <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4">
        <h3 className="text-base font-extrabold text-slate-900">Gợi ý đồng hành cùng học sinh</h3>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
          {report.recommendations.map((r, i) => <li key={i}>{r}</li>)}
        </ul>
        <div>
          <label htmlFor="parent-note" className="block text-sm font-bold text-slate-700 mb-1.5">Ghi chú của phụ huynh (không bắt buộc)</label>
          <textarea id="parent-note" value={note} maxLength={1000} onChange={(e) => setNote(e.target.value)} rows={3}
            placeholder="Lời nhắn hoặc mục tiêu cho kỳ học tiếp theo…"
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm outline-none focus:border-indigo-400" />
          <p className="text-xs text-slate-500 mt-1">Ghi chú được đưa vào bản in hoặc PDF và không lưu lại sau khi rời trang này.</p>
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
          <input type="checkbox" checked={includeDetails} onChange={(e) => setIncludeDetails(e.target.checked)} className="w-4 h-4 accent-indigo-600" />
          Đưa danh sách bài đã nộp và các câu chưa đúng vào bản in, PDF
        </label>
        <p className="text-xs text-slate-500 leading-relaxed">Báo cáo tổng hợp các bài đã nộp ở tất cả các lớp. XP thưởng khi hoàn thành bài học không gắn với bài nộp nên không tính vào đây. Điểm quy đổi = tổng điểm đạt được / tổng điểm tối đa × 10.</p>
      </div>

      {createPortal(
        <div id="report-print-root">
          <PrintableReport report={report} user={user} note={note} includeDetails={includeDetails} createdAt={now} />
        </div>,
        document.body
      )}
    </div>
  );
};

function ItemView({ item }: { item: ReportItem }) {
  const a = item.attempt;
  return (
    <div className="rounded-xl bg-slate-50 border border-slate-100 p-3 text-sm space-y-1.5 break-words">
      <div className="flex flex-wrap justify-between gap-2 text-xs">
        <span className="text-slate-500">{dateTime(item.submittedAt)} · {a.chapterTitle}</span>
        <span className={"font-bold " + (a.isCorrect ? "text-emerald-700" : "text-rose-700")}>{a.isCorrect ? "Đúng" : "Chưa đúng"} · {num(a.score)}/{num(a.maxScore)} điểm</span>
      </div>
      <div className="text-slate-800 font-medium"><MathText text={a.prompt} /></div>
      <div className="text-xs text-slate-600">Học sinh trả lời: <MathText text={answerText(item)} /></div>
      {!a.isCorrect && <div className="text-xs text-slate-600">Đáp án: <MathText text={a.finalAnswerDisplay} /></div>}
      {a.mistakeNote && <div className="text-xs text-amber-800"><MathText text={a.mistakeNote} /></div>}
    </div>
  );
}
