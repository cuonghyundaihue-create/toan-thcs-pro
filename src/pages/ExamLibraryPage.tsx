import React, { useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowLeft, BookOpen, Camera, CheckSquare, Clock, Download, History,
  Library, Loader2, Pause, Play, Printer, Save, School, Search, Sparkles
} from "lucide-react";
import type { Grade, SubmissionRecord, UserProfile } from "../types";
import { PAPER_EXAMS } from "../data/paperExams";
import {
  buildPaperSubmission, emptyGrades, filterPaperExams, formatClock,
  PAPER_LEVELS, PAPER_TERMS, PaperExam, PaperFilter, PaperGrade,
  PaperLevel, PaperTerm, questionScore, totalPaperScore
} from "../engine/paperExam";
import type { VisionProvider } from "../engine/visionGrading";
import { visionGrade, visionStatus } from "../services/vision";
import { loadPaperDraft, savePaperDraft } from "../services/paperDrafts";
import { MathText } from "../components/MathText";
import { newId, PaperImages, PaperPage, PaperViewer } from "../components/PaperImages";
import { VisionSettings } from "../components/VisionSettings";
import { fmt, fmtDate, gradingLabel, PaperResultView } from "../components/PaperResultView";

type View = "library" | "detail" | "paper" | "upload" | "grade" | "history" | "result";

interface Session {
  id: string;
  exam: PaperExam;
  startedAt: number;
  accumulated: number; // mili giây đã chạy trước lần tiếp tục gần nhất
  runningSince: number | null;
  pages: PaperPage[];
  grades: Record<string, PaperGrade>;
  comment: string;
  mode: "ai" | "offline";
  aiDone: boolean;
  provider: VisionProvider;
  reviewed: string[];
}

// Giữ bài đang làm khi học sinh chuyển sang mục khác trong cùng phiên.
type StoredDraft = { session: Session; view: View; updatedAt?: number };
const drafts = new Map<string, StoredDraft>();
const loadedDrafts = new Set<string>();

function elapsed(s: Session, now = Date.now()): number {
  return (s.accumulated + (s.runningSince !== null ? Math.max(0, now - s.runningSince) : 0)) / 1000;
}

const primary = "inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed";
const secondary = "inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-sm font-bold disabled:opacity-50 disabled:cursor-not-allowed";
const field = "w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800";

const levelStyle: Record<PaperLevel, string> = {
  basic: "bg-emerald-50 text-emerald-700 border-emerald-200",
  advanced: "bg-sky-50 text-sky-700 border-sky-200",
  gifted: "bg-amber-50 text-amber-800 border-amber-200",
  specialized: "bg-purple-50 text-purple-700 border-purple-200"
};

interface Props {
  user: UserProfile;
  submissions: SubmissionRecord[];
  onRecordSubmission: (sub: SubmissionRecord) => Promise<void> | void;
  onNavigate: (tab: string) => void;
}

export const ExamLibraryPage: React.FC<Props> = ({ user, submissions, onRecordSubmission, onNavigate }) => {
  const initial = drafts.get(user.id);
  const [view, setView] = useState<View>(initial?.view || "library");
  const [session, setSession] = useState<Session | null>(initial?.session || null);
  const [selected, setSelected] = useState<PaperExam | null>(initial?.session.exam || null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [showSolutions, setShowSolutions] = useState(false);
  const [printSolutions, setPrintSolutions] = useState(false);
  const [filter, setFilter] = useState<PaperFilter>({
    grade: user.grade, term: "all", school: "all", level: "all", search: ""
  });
  const [now, setNow] = useState(Date.now());
  const [imageBusy, setImageBusy] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [saving, setSaving] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [showConfig, setShowConfig] = useState(false);
  const [configured, setConfigured] = useState(false);
  const [qIndex, setQIndex] = useState(0);
  const aiLock = useRef(false);
  const saveLock = useRef(false);
  const mounted = useRef(true);

  const mine = useMemo(() => submissions
    .filter((s) => s.userId === user.id && s.paperExam)
    .sort((a, b) => b.submittedAt.localeCompare(a.submittedAt)), [submissions, user.id]);
  const filtered = useMemo(() => {
    const result = filterPaperExams(PAPER_EXAMS, filter);
    if (filter.grade === 7 && filter.term === "all") {
      return [...result].sort((a, b) => Number(b.term === "ck1") - Number(a.term === "ck1"));
    }
    return result;
  }, [filter]);
  const schools = useMemo(() => Array.from(new Set(PAPER_EXAMS.map((e) => e.school))).sort((a, b) => a.localeCompare(b, "vi")), []);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  const [draftReady, setDraftReady] = useState(loadedDrafts.has(user.id));
  const [draftStored, setDraftStored] = useState(false);

  useEffect(() => {
    if (loadedDrafts.has(user.id)) {
      setDraftReady(true);
      return;
    }
    let canceled = false;
    loadPaperDraft<StoredDraft>(user.id).then((d) => {
      if (canceled) return;
      if (d?.session?.exam && !submissions.some((x) => x.id === d.session.id)) {
        const restored = { ...d.session };
        if (restored.runningSince !== null) {
          const end = Math.max(restored.runningSince, d.updatedAt || restored.runningSince);
          restored.accumulated += end - restored.runningSince;
          restored.runningSince = null;
        }
        const v: View = ["paper", "upload", "grade"].includes(d.view) ? d.view : "paper";
        drafts.set(user.id, { session: restored, view: v });
        setSession(restored);
        setSelected(restored.exam);
        setView(v);
      }
    }).catch(() => {}).finally(() => {
      if (!canceled) {
        loadedDrafts.add(user.id);
        setDraftReady(true);
      }
    });
    return () => { canceled = true; };
    // Chỉ khôi phục một lần cho mỗi học sinh.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user.id]);

  useEffect(() => {
    if (!draftReady) return;
    let canceled = false;
    if (session) {
      const active = view === "paper" || view === "upload" || view === "grade";
      const d = { session, view: active ? view : (drafts.get(user.id)?.view || "paper"), updatedAt: Date.now() };
      drafts.set(user.id, d);
      savePaperDraft(user.id, d).then(() => { if (!canceled) setDraftStored(true); }).catch(() => { if (!canceled) setDraftStored(false); });
    } else {
      drafts.delete(user.id);
      savePaperDraft(user.id, null).catch(() => {});
    }
    return () => { canceled = true; };
  }, [session, view, user.id, draftReady]);

  // Ghi nhận thời điểm cuối khi đóng ứng dụng để đồng hồ không chạy thêm lúc đã đóng.
  useEffect(() => {
    if (!session) return;
    const saveTime = () => {
      const d = drafts.get(user.id);
      if (d) void savePaperDraft(user.id, { ...d, updatedAt: Date.now() }).catch(() => {});
    };
    window.addEventListener("pagehide", saveTime);
    const timer = window.setInterval(saveTime, 15000);
    return () => {
      window.removeEventListener("pagehide", saveTime);
      window.clearInterval(timer);
    };
  }, [session?.id, user.id]);

  useEffect(() => {
    if (!session || session.runningSince === null) return;
    const t = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(t);
  }, [session?.id, session?.runningSince]);

  useEffect(() => {
    if (!session || draftStored) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); e.returnValue = ""; };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [Boolean(session), draftStored]);

  const provider = session?.provider || "gemini";
  const refreshStatus = () => {
    visionStatus().then((list) => {
      if (mounted.current) setConfigured(Boolean(list.find((s) => s.provider === provider)?.configured));
    }).catch(() => {});
  };
  useEffect(() => { refreshStatus(); }, [provider, view]);

  const go = (v: View) => {
    setView(v);
    setError("");
    setMessage("");
    window.scrollTo({ top: 0 });
  };

  const update = (fn: (s: Session) => Session) => setSession((s) => s ? fn(s) : s);

  const openExam = (e: PaperExam) => {
    setSelected(e);
    setShowSolutions(false);
    setPrintSolutions(false);
    go("detail");
  };

  const start = (e: PaperExam) => {
    if (!draftReady) return;
    if (session) {
      if (session.exam.id === e.id) {
        resume();
        return;
      }
      if (!window.confirm("Bạn đang có một bài làm trên giấy chưa lưu. Bỏ bài đó để bắt đầu đề mới?")) return;
    }
    const t = Date.now();
    setSession({
      id: "paper-" + newId(),
      exam: e,
      startedAt: t,
      accumulated: 0,
      runningSince: t,
      pages: [],
      grades: emptyGrades(e),
      comment: "",
      mode: "offline",
      aiDone: false,
      provider: "gemini",
      reviewed: []
    });
    setSelected(e);
    setPrintSolutions(false);
    setQIndex(0);
    setNow(t);
    go("paper");
  };

  const resume = () => {
    if (!session) return;
    setSelected(session.exam);
    const d = drafts.get(user.id);
    go(session.runningSince !== null ? "paper" : d && ["paper", "upload", "grade"].includes(d.view) ? d.view : "upload");
  };

  const discard = () => {
    if (aiLock.current || saveLock.current) return;
    if (!window.confirm("Bỏ bài đang làm? Ảnh và điểm chưa lưu sẽ bị xóa.")) return;
    drafts.delete(user.id);
    setSession(null);
    go("library");
  };

  const togglePause = () => {
    const t = Date.now();
    update((s) => s.runningSince !== null
      ? { ...s, accumulated: s.accumulated + (t - s.runningSince), runningSince: null }
      : { ...s, runningSince: t });
    setNow(t);
  };

  const finishPaper = () => {
    const t = Date.now();
    update((s) => s.runningSince !== null
      ? { ...s, accumulated: s.accumulated + (t - s.runningSince), runningSince: null }
      : s);
    go("upload");
  };

  const printExam = async (e: PaperExam, action: "print" | "pdf") => {
    if (printing) return;
    setPrinting(true);
    setError("");
    setMessage("");
    try {
      await document.fonts?.ready;
      await new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));
      if (window.mathApp?.exportReport) {
        const r = await window.mathApp.exportReport(action, e.id + ".pdf");
        if (r.canceled) setMessage(action === "pdf" ? "Đã hủy lưu PDF." : "Đã hủy in đề.");
        else if (!r.ok) setError(r.error || "Không thể in đề. Vui lòng thử lại.");
        else setMessage(action === "pdf" ? "Đã lưu đề thi PDF." : "Đã gửi đề thi tới máy in.");
      } else if (!window.mathApp) {
        window.print();
      } else setError("Phiên bản ứng dụng chưa hỗ trợ in đề. Vui lòng cập nhật.");
    } catch {
      setError("Không thể in đề. Vui lòng thử lại.");
    } finally {
      setPrinting(false);
    }
  };

  const setPages: React.Dispatch<React.SetStateAction<PaperPage[]>> = (action) => {
    update((s) => {
      const pages = typeof action === "function" ? action(s.pages) : action;
      // Ảnh thay đổi thì kết quả AI trước đó không còn khớp.
      if (s.aiDone) return { ...s, pages, grades: emptyGrades(s.exam), comment: "", aiDone: false, reviewed: [] };
      return { ...s, pages };
    });
  };

  const runAI = async () => {
    if (!session || aiLock.current) return;
    aiLock.current = true;
    setAiBusy(true);
    setError("");
    setMessage("");
    const current = session;
    try {
      const r = await visionGrade({ provider: current.provider, exam: current.exam, images: current.pages.map((p) => p.data) });
      if (!r.ok) {
        setError(r.error);
        if (!configured) setShowConfig(true);
      } else {
        update((s) => ({
          ...s,
          grades: r.result.grades,
          comment: r.result.comment,
          aiDone: true,
          reviewed: s.exam.questions.map((q) => q.id)
        }));
        setMessage("AI đã chấm xong. Hãy kiểm tra lại điểm từng câu trước khi lưu.");
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Không chấm được bài bằng AI.");
    } finally {
      aiLock.current = false;
      setAiBusy(false);
    }
  };

  const changeMode = (mode: "ai" | "offline") => {
    if (!session || session.mode === mode || aiBusy) return;
    const hasGrades = Object.values(session.grades).some((g) => g.awarded.length || g.comment || g.errorStep);
    if (hasGrades && !window.confirm("Đổi chế độ chấm sẽ xóa điểm và nhận xét hiện tại. Tiếp tục?")) return;
    update((s) => ({ ...s, mode, grades: emptyGrades(s.exam), comment: "", aiDone: false, reviewed: [] }));
    setError("");
    setMessage("");
  };

  const setGrade = (qid: string, fn: (g: PaperGrade) => PaperGrade) => {
    update((s) => ({ ...s, grades: { ...s.grades, [qid]: fn(s.grades[qid] || { awarded: [], comment: "" }) } }));
  };

  const save = async () => {
    if (!session || saveLock.current || aiLock.current) return;
    if (session.mode === "ai" && !session.aiDone) {
      setError("Hãy chấm bài bằng AI hoặc chuyển sang chấm ngoại tuyến trước khi lưu.");
      return;
    }
    const missing = session.exam.questions.findIndex((q) => !session.reviewed.includes(q.id));
    if (missing >= 0) {
      setQIndex(missing);
      setError("Hãy xác nhận đã chấm câu " + (missing + 1) + " trước khi lưu.");
      return;
    }
    saveLock.current = true;
    setSaving(true);
    setError("");
    try {
      const sub = buildPaperSubmission({
        id: session.id,
        user,
        exam: session.exam,
        images: session.pages.map((p) => p.data),
        grades: session.grades,
        comment: session.comment,
        gradingMode: session.mode,
        provider: session.mode === "ai" ? session.provider : undefined,
        startedAt: session.startedAt,
        durationSeconds: elapsed(session)
      });
      await onRecordSubmission(sub);
      drafts.delete(user.id);
      setSession(null);
      setSavedId(sub.id);
      go("result");
    } catch (e) {
      setError(e instanceof Error ? "Không lưu được bài: " + e.message : "Không lưu được bài.");
    } finally {
      saveLock.current = false;
      setSaving(false);
    }
  };

  const notices = (
    <>
      {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</div>}
      {message && <div role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">{message}</div>}
    </>
  );

  const printPortal = (e: PaperExam) => createPortal(
    <div id="report-print-root">
      <div className="printable-report">
        <header className="pr-header">
          <div className="pr-brand">ĐỀ LUYỆN TẬP · LỚP {e.grade}</div>
          <h1>{e.title}</h1>
          <p>Tham khảo cấu trúc: {e.school} · {PAPER_LEVELS[e.level]}</p>
          <p>Thời gian: {e.durationMinutes} phút · Tổng điểm: 10</p>
          <p>Họ và tên: {user.fullName} ................................................</p>
        </header>
        {e.questions.map((q, i) => (
          <div className="pr-question" key={q.id} style={{ padding: "12px 0", fontSize: "12pt" }}>
            <strong>Câu {i + 1} ({fmt(q.points)} điểm). </strong><MathText text={q.prompt} />
          </div>
        ))}
        {printSolutions && view === "detail" && (
          <section style={{ breakBefore: "page" }}>
            <h2>Lời giải và barem chấm điểm</h2>
            {e.questions.map((q, i) => (
              <div className="pr-question" key={q.id}>
                <strong>Câu {i + 1}</strong>
                <ul>{q.rubric.map((c) => <li key={c.id}><MathText text={c.label} /> <strong>({fmt(c.points)} điểm)</strong></li>)}</ul>
                <p><strong>Đáp án: </strong><MathText text={q.answer} /></p>
              </div>
            ))}
          </section>
        )}
      </div>
    </div>,
    document.body
  );

  const draftBanner = session && (view === "library" || view === "history" || view === "detail") && (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 flex flex-wrap items-center justify-between gap-3">
      <p className="text-sm text-amber-900"><strong>Bài chưa lưu:</strong> {session.exam.title}</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={primary} onClick={resume}>Tiếp tục bài đang làm</button>
        <button type="button" className={secondary} onClick={discard}>Bỏ bài</button>
      </div>
    </div>
  );

  if (view === "library") {
    return (
      <div className="space-y-5">
        <div className="rounded-3xl bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white flex flex-wrap justify-between items-center gap-4">
          <div>
            <div className="flex items-center gap-2 text-indigo-100 text-sm font-bold"><Library className="w-4 h-4" /> Lớp 6–9 · Đề trắc nghiệm và tự luận</div>
            <h2 className="text-2xl sm:text-3xl font-extrabold mt-1">Kho đề thi chọn lọc</h2>
            <p className="mt-2 text-sm text-indigo-50 max-w-2xl">{PAPER_EXAMS.length} đề do ứng dụng biên soạn, tham khảo cấu trúc đề của các trường và kỳ thi tuyển chọn. Mỗi đề 10 điểm, có lời giải chi tiết và barem từng ý. Đây không phải đề gốc của các trường.</p>
          </div>
          <button type="button" onClick={() => go("history")} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-indigo-700">
            <History className="w-4 h-4" /> Lịch sử thi ({mine.length})
          </button>
        </div>
        {draftBanner}
        <details className="rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-700">
          <summary className="cursor-pointer font-bold text-slate-900">Hướng dẫn làm bài ra giấy và chấm điểm</summary>
          <ol className="list-decimal pl-5 mt-3 space-y-2 leading-relaxed">
            <li>Chọn đề bằng các bộ lọc. Bấm “Xem đề & lời giải” để xem trước, hoặc bấm “Làm bài ra giấy & Nộp ảnh chấm điểm” để bắt đầu.</li>
            <li>In đề hoặc lưu PDF, làm bài vào vở theo đồng hồ. Khi xong, bấm “Nộp ảnh bài làm”.</li>
            <li>Chụp từng trang bằng camera hoặc tải ảnh JPG, PNG, WEBP. Xoay ảnh và sắp xếp đúng thứ tự trang.</li>
            <li>Chấm ngoại tuyến bằng cách đánh dấu các ý đạt theo barem, hoặc chấm bằng AI sau khi nhập API Key. Kiểm tra điểm, ghi nhận xét rồi lưu kết quả.</li>
            <li>Bài đang làm được tự lưu nháp trên máy cho từng học sinh. Bài đã lưu nằm trong Lịch sử thi và Báo cáo phụ huynh; câu chưa đạt được thêm vào Sổ tay câu sai.</li>
          </ol>
        </details>
        {(filter.grade === 7 || filter.term === "ck1") && (
          <section aria-label="Ôn thi Cuối kỳ 1 lớp 7" data-testid="grade7-final1" className="rounded-2xl border border-amber-200 bg-amber-50 p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h3 className="font-extrabold text-amber-950">Ôn thi Cuối kỳ 1 — Lớp 7: {PAPER_EXAMS.filter((e) => e.grade === 7 && e.term === "ck1").length} đề</h3>
              <p className="text-sm text-amber-900 mt-1">Từ đề cơ bản để đạt điểm 8–9 đến đề nâng cao, chọn lọc và chuyên. Mỗi đề có lời giải chi tiết và barem từng ý.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={primary} aria-pressed={filter.grade === 7 && filter.term === "ck1"} onClick={() => setFilter({ grade: 7, term: "ck1", school: "all", level: "all", search: "" })}>
                Xem tất cả đề Cuối kỳ 1 lớp 7
              </button>
            </div>
          </section>
        )}
        <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            <label className="text-xs font-bold text-slate-600 space-y-1">Khối lớp
              <select aria-label="Khối lớp" className={field} value={filter.grade} onChange={(e) => setFilter({ ...filter, grade: e.target.value === "all" ? "all" : Number(e.target.value) as Grade })}>
                <option value="all">Tất cả các lớp</option>
                {[6, 7, 8, 9].map((g) => <option key={g} value={g}>Lớp {g} ({PAPER_EXAMS.filter((e) => e.grade === g).length} đề)</option>)}
              </select>
            </label>
            <label className="text-xs font-bold text-slate-600 space-y-1">Kỳ thi
              <select aria-label="Kỳ thi" className={field} value={filter.term} onChange={(e) => setFilter({ ...filter, term: e.target.value as PaperTerm | "all" })}>
                <option value="all">Tất cả các kỳ</option>
                {Object.entries(PAPER_TERMS).map(([k, v]) => <option key={k} value={k}>{v} ({PAPER_EXAMS.filter((e) => e.term === k && (filter.grade === "all" || e.grade === filter.grade)).length} đề)</option>)}
              </select>
            </label>
            <label className="text-xs font-bold text-slate-600 space-y-1">Trường / đơn vị tham khảo
              <select aria-label="Trường" className={field} value={filter.school} onChange={(e) => setFilter({ ...filter, school: e.target.value })}>
                <option value="all">Tất cả các trường</option>
                {schools.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
            <label className="text-xs font-bold text-slate-600 space-y-1">Mức độ chọn lọc
              <select aria-label="Mức độ chọn lọc" className={field} value={filter.level} onChange={(e) => setFilter({ ...filter, level: e.target.value as PaperLevel | "all" })}>
                <option value="all">Tất cả mức độ</option>
                {Object.entries(PAPER_LEVELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
              </select>
            </label>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px] basis-full sm:basis-auto">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input aria-label="Tìm đề thi" value={filter.search} onChange={(e) => setFilter({ ...filter, search: e.target.value })} placeholder="Tìm theo tên đề, trường hoặc kỳ thi…" className={field + " pl-9"} />
            </div>
            <span className="text-sm font-bold text-slate-600" data-testid="exam-count">{filtered.length}/{PAPER_EXAMS.length} đề</span>
            <button type="button" className="text-sm font-bold text-indigo-700 hover:underline" onClick={() => setFilter({ grade: "all", term: "all", school: "all", level: "all", search: "" })}>Xem tất cả</button>
          </div>
        </div>
        {filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-600">
            Không có đề phù hợp với bộ lọc. Hãy thay đổi bộ lọc hoặc bấm “Xem tất cả”.
          </div>
        )}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {filtered.map((e) => {
            const done = mine.filter((s) => s.paperExam?.examId === e.id);
            return (
              <article key={e.id} data-testid="exam-card" className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col gap-3 shadow-sm">
                <div className="flex flex-wrap gap-2 text-xs font-bold">
                  <span className="rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-indigo-700">Lớp {e.grade}</span>
                  <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 text-slate-700">{PAPER_TERMS[e.term]}</span>
                  <span className={"rounded-full border px-2.5 py-1 " + levelStyle[e.level]}>{PAPER_LEVELS[e.level]}</span>
                </div>
                <h3 className="text-lg font-extrabold text-slate-900">{e.title}</h3>
                <p className="text-sm text-slate-600 flex items-start gap-2"><School className="w-4 h-4 mt-0.5 shrink-0" />{e.school}</p>
                <p className="text-sm text-slate-600 flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="inline-flex items-center gap-1"><Clock className="w-4 h-4" />{e.durationMinutes} phút</span>
                  <span>{e.questions.some((q) => q.prompt.startsWith("Trắc nghiệm.")) ? e.questions.filter((q) => q.prompt.startsWith("Trắc nghiệm.")).length + " câu trắc nghiệm + " + e.questions.filter((q) => !q.prompt.startsWith("Trắc nghiệm.")).length + " câu tự luận" : e.questions.length + " câu tự luận"}</span><span>10 điểm</span>
                  {done.length > 0 && <span className="font-bold text-emerald-700">Đã làm {done.length} lần · Gần nhất {fmt(done[0].score10)}/10</span>}
                </p>
                <div className="mt-auto pt-2 flex flex-wrap gap-2">
                  <button type="button" className={secondary} onClick={() => openExam(e)}><BookOpen className="w-4 h-4" /> Xem đề & lời giải</button>
                  <button type="button" className={primary} onClick={() => start(e)}><Camera className="w-4 h-4" /> Làm bài ra giấy & Nộp ảnh chấm điểm</button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    );
  }

  if (view === "detail" && selected) {
    const e = selected;
    return (
      <div className="space-y-4">
        {draftBanner}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button type="button" className={secondary} onClick={() => go("library")}><ArrowLeft className="w-4 h-4" /> Về kho đề</button>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={secondary} disabled={printing} onClick={() => printExam(e, "print")}><Printer className="w-4 h-4" /> In đề</button>
            <button type="button" className={primary} onClick={() => start(e)}><Camera className="w-4 h-4" /> Làm bài ra giấy & Nộp ảnh chấm điểm</button>
          </div>
        </div>
        {notices}
        <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7">
          <h2 className="text-2xl font-extrabold">{e.title}</h2>
          <p className="text-sm text-slate-600 mt-2">Tham khảo cấu trúc: {e.school} · {PAPER_LEVELS[e.level]} · {e.durationMinutes} phút · 10 điểm</p>
          <div className="mt-4 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-4">
            <button type="button" className={secondary} onClick={() => setShowSolutions(!showSolutions)}>{showSolutions ? "Ẩn lời giải và barem" : "Hiện lời giải và barem"}</button>
            <label className="inline-flex items-center gap-2 text-sm text-slate-700">
              <input type="checkbox" checked={printSolutions} onChange={(e) => setPrintSolutions(e.target.checked)} className="w-4 h-4 accent-indigo-600" />
              In kèm lời giải và barem
            </label>
          </div>
          <div className="mt-5 space-y-4">
            {e.questions.map((q, i) => (
              <article key={q.id} className="rounded-2xl border border-slate-200 p-4">
                <div className="flex flex-wrap justify-between gap-2 mb-2">
                  <h3 className="font-extrabold">Câu {i + 1} <span className="text-indigo-700">({fmt(q.points)} điểm)</span></h3>
                  <span className="text-xs text-slate-500">{q.chapterTitle}</span>
                </div>
                <div className="leading-relaxed overflow-x-auto"><MathText text={q.prompt} /></div>
                {showSolutions && (
                  <div className="mt-4 rounded-xl bg-slate-50 p-4 space-y-3 text-sm">
                    <h4 className="font-extrabold">Lời giải chi tiết</h4>
                    <ol className="list-decimal pl-5 space-y-2">{q.steps.map((s, j) => <li key={j} className="leading-relaxed"><MathText text={s} /></li>)}</ol>
                    <p><strong>Đáp án: </strong><MathText text={q.answer} /></p>
                    <h4 className="font-extrabold pt-1">Barem chấm điểm</h4>
                    <div className="overflow-x-auto">
                      <table className="w-full bg-white border border-slate-200">
                        <thead><tr className="bg-indigo-50 text-left"><th className="p-2">Ý chấm</th><th className="p-2 w-20 text-center">Điểm</th></tr></thead>
                        <tbody>{q.rubric.map((c) => <tr key={c.id} className="border-t border-slate-200"><td className="p-2"><MathText text={c.label} /></td><td className="p-2 text-center font-bold">{fmt(c.points)}</td></tr>)}</tbody>
                      </table>
                    </div>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
        {printPortal(e)}
      </div>
    );
  }

  if (view === "history") {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <h2 className="text-2xl font-extrabold">Lịch sử thi trên giấy</h2>
          <button type="button" className={secondary} onClick={() => go("library")}><ArrowLeft className="w-4 h-4" /> Về kho đề</button>
        </div>
        {draftBanner}
        {mine.length === 0 && <div className="rounded-2xl bg-white border border-slate-200 p-10 text-center text-slate-600">Chưa có bài thi trên giấy nào được lưu.</div>}
        <div className="space-y-3">
          {mine.map((s) => (
            <button type="button" key={s.id} data-testid="paper-history-item" onClick={() => { setSavedId(s.id); go("result"); }}
              className="w-full text-left rounded-2xl border border-slate-200 bg-white p-4 flex items-center gap-4 hover:border-indigo-300">
              <img src={s.paperExam!.images[0]} alt="" className="w-14 h-16 object-cover rounded-lg border border-slate-200 shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="font-extrabold text-slate-900">{s.title}</div>
                <div className="text-xs text-slate-500 mt-1">{fmtDate(s.submittedAt)} · {gradingLabel(s)} · {s.paperExam!.images.length} trang ảnh</div>
              </div>
              <div className="text-xl font-extrabold text-indigo-700 whitespace-nowrap">{fmt(s.score10)}/10</div>
            </button>
          ))}
        </div>
      </div>
    );
  }

  if (view === "result") {
    const sub = mine.find((s) => s.id === savedId);
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap gap-2">
          <button type="button" className={secondary} onClick={() => go("history")}><ArrowLeft className="w-4 h-4" /> Lịch sử thi</button>
          <button type="button" className={secondary} onClick={() => go("library")}>Về kho đề</button>
          <button type="button" className={secondary} onClick={() => onNavigate("mistakes")}>Sổ tay câu sai</button>
          <button type="button" className={secondary} onClick={() => onNavigate("report")}>Báo cáo phụ huynh</button>
        </div>
        {sub ? <PaperResultView sub={sub} /> : <p>Không tìm thấy bài thi.</p>}
      </div>
    );
  }

  if (!session) return null;
  const s = session;
  const e = s.exam;
  const used = elapsed(s, now);
  const limit = e.durationMinutes * 60;
  const remaining = limit - used;
  const total = totalPaperScore(e, s.grades);

  const steps = (
    <ol className="flex flex-wrap gap-2 text-xs font-bold" aria-label="Các bước làm bài">
      {([["paper", "1. Làm bài ra giấy"], ["upload", "2. Nộp ảnh bài làm"], ["grade", "3. Chấm điểm và lưu"]] as [View, string][]).map(([v, label]) => (
        <li key={v} aria-current={view === v ? "step" : undefined}
          className={"rounded-full px-3 py-1.5 " + (view === v ? "bg-indigo-600 text-white" : "bg-slate-200 text-slate-600")}>{label}</li>
      ))}
    </ol>
  );

  if (view === "paper") {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button type="button" className={secondary} onClick={() => go("library")}><ArrowLeft className="w-4 h-4" /> Về kho đề</button>
          {steps}
        </div>
        <div className="sticky top-0 z-10 rounded-2xl border border-slate-200 bg-white/95 backdrop-blur p-3 flex flex-wrap items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-3">
            <Clock className={"w-6 h-6 " + (remaining <= 300 ? "text-rose-600" : "text-indigo-600")} />
            <div>
              <div className={"text-2xl font-extrabold tabular-nums " + (remaining <= 0 ? "text-rose-600" : "text-slate-900")} role="timer" aria-label="Thời gian còn lại">{formatClock(Math.max(0, remaining))}</div>
              <div className="text-xs text-slate-500">{s.runningSince === null ? "Đang tạm dừng" : "Thời gian còn lại"} · Đã làm {formatClock(used)}</div>
            </div>
            <button type="button" className={secondary + " ml-2"} onClick={togglePause}>
              {s.runningSince !== null ? <><Pause className="w-4 h-4" /> Tạm dừng</> : <><Play className="w-4 h-4" /> Tiếp tục</>}
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className={secondary} disabled={printing} onClick={() => printExam(e, "print")}><Printer className="w-4 h-4" /> In đề</button>
            {window.mathApp?.exportReport && <button type="button" className={secondary} disabled={printing} onClick={() => printExam(e, "pdf")}><Download className="w-4 h-4" /> Lưu PDF</button>}
            <button type="button" className={primary} onClick={finishPaper}><Camera className="w-4 h-4" /> Nộp ảnh bài làm</button>
          </div>
        </div>
        {remaining <= 0 && <div role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">Đã hết thời gian làm bài. Bạn vẫn có thể nộp ảnh để chấm điểm.</div>}
        {notices}
        <div className="max-w-4xl mx-auto rounded-2xl border border-slate-200 bg-white px-5 py-8 sm:px-12 sm:py-10 shadow-sm">
          <header className="text-center border-b border-slate-200 pb-5 mb-6">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">Đề luyện tập · Lớp {e.grade}</p>
            <h2 className="text-2xl font-extrabold mt-2">{e.title}</h2>
            <p className="text-sm text-slate-600 mt-2">Thời gian: {e.durationMinutes} phút · Tổng điểm: 10</p>
          </header>
          <p className="text-sm text-slate-600 mb-6">Trình bày bài làm vào vở, ghi rõ số thứ tự từng câu. Chụp ảnh hoặc tải ảnh các trang vở lên khi hoàn thành.</p>
          <div className="space-y-7">
            {e.questions.map((q, i) => (
              <div key={q.id} className="text-base leading-8 overflow-x-auto">
                <strong>Câu {i + 1} ({fmt(q.points)} điểm). </strong><MathText text={q.prompt} />
              </div>
            ))}
          </div>
          <p className="text-center text-sm text-slate-400 mt-10">— Hết —</p>
        </div>
        {printPortal(e)}
      </div>
    );
  }

  if (view === "upload") {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button type="button" className={secondary} disabled={imageBusy} onClick={() => {
            update((x) => x.runningSince === null ? { ...x, runningSince: Date.now() } : x);
            go("paper");
          }}><ArrowLeft className="w-4 h-4" /> Quay lại đề</button>
          {steps}
        </div>
        <div>
          <h2 className="text-2xl font-extrabold">Nộp ảnh bài làm</h2>
          <p className="text-sm text-slate-600 mt-1">{e.title} · Thời gian làm bài {formatClock(used)}. Sắp xếp ảnh theo đúng thứ tự trang.</p>
        </div>
        {notices}
        <div className="rounded-3xl border border-slate-200 bg-white p-4 sm:p-6">
          <PaperImages pages={s.pages} setPages={setPages} onBusyChange={setImageBusy} />
        </div>
        <div className="flex flex-wrap justify-between gap-2">
          <button type="button" className={secondary} onClick={discard} disabled={imageBusy}>Bỏ bài</button>
          <button type="button" className={primary} disabled={!s.pages.length || imageBusy} onClick={() => { setQIndex(0); go("grade"); }}>Tiếp tục chấm điểm</button>
        </div>
      </div>
    );
  }

  if (view === "grade") {
    const q = e.questions[Math.min(qIndex, e.questions.length - 1)];
    const g = s.grades[q.id] || { awarded: [], comment: "" };
    const locked = aiBusy || saving;
    const canEdit = !locked && (s.mode === "offline" || s.aiDone);
    const reviewed = s.reviewed.includes(q.id);
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button type="button" className={secondary} disabled={locked} onClick={() => go("upload")}><ArrowLeft className="w-4 h-4" /> Sửa ảnh bài làm</button>
          {steps}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold">Chấm bài thi</h2>
            <p className="text-sm text-slate-600 mt-1">{e.title}</p>
          </div>
          <div className="rounded-2xl bg-indigo-600 text-white px-5 py-2.5 text-center">
            <div className="text-xs text-indigo-100">Tổng điểm</div>
            <div className="text-2xl font-extrabold" data-testid="grading-total">{fmt(total)}/10</div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3" role="group" aria-label="Chế độ chấm điểm">
          <button type="button" aria-pressed={s.mode === "offline"} disabled={locked} onClick={() => changeMode("offline")}
            className={"text-left rounded-2xl border-2 p-4 " + (s.mode === "offline" ? "border-indigo-600 bg-indigo-50" : "border-slate-200 bg-white")}>
            <div className="font-extrabold flex items-center gap-2"><CheckSquare className="w-5 h-5 text-indigo-600" /> Chấm ngoại tuyến theo barem</div>
            <p className="text-xs text-slate-600 mt-1">Đối chiếu ảnh với lời giải, đánh dấu từng ý đạt. Không cần mạng.</p>
          </button>
          <button type="button" aria-pressed={s.mode === "ai"} disabled={locked} onClick={() => changeMode("ai")}
            className={"text-left rounded-2xl border-2 p-4 " + (s.mode === "ai" ? "border-indigo-600 bg-indigo-50" : "border-slate-200 bg-white")}>
            <div className="font-extrabold flex items-center gap-2"><Sparkles className="w-5 h-5 text-indigo-600" /> AI Vision chấm tự động</div>
            <p className="text-xs text-slate-600 mt-1">Gemini hoặc OpenAI đọc bài viết tay, cho điểm và chỉ ra bước sai.</p>
          </button>
        </div>

        {s.mode === "ai" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-4 space-y-4">
            <div className="flex flex-wrap items-end gap-3">
              <label className="text-xs font-bold text-slate-600 space-y-1">Dịch vụ AI
                <select aria-label="Chọn dịch vụ AI" disabled={locked} className={field} value={s.provider}
                  onChange={(ev) => update((x) => ({ ...x, provider: ev.target.value as VisionProvider }))}>
                  <option value="gemini">Google Gemini</option>
                  <option value="openai">OpenAI</option>
                </select>
              </label>
              <button type="button" className={primary} disabled={locked} onClick={runAI}>
                {aiBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                {aiBusy ? "AI đang đọc và chấm bài…" : s.aiDone ? "Chấm lại bằng AI" : "Chấm bài bằng AI"}
              </button>
              <button type="button" className={secondary} disabled={locked} onClick={() => setShowConfig(!showConfig)}>{showConfig ? "Đóng cấu hình AI" : "Nhập API Key / cấu hình AI"}</button>
            </div>
            <p className="text-xs text-slate-500">Ảnh bài làm, đề bài và barem sẽ được gửi tới {s.provider === "gemini" ? "Google Gemini" : "OpenAI"} khi bạn bấm chấm. Kết quả AI chỉ mang tính tham khảo; phụ huynh hoặc giáo viên nên kiểm tra lại.</p>
            {(showConfig || !configured) && (
              <div className="max-w-xl border-t border-slate-100 pt-4">
                <VisionSettings provider={s.provider} onProviderChange={(p) => update((x) => ({ ...x, provider: p }))} onSaved={() => { refreshStatus(); setShowConfig(false); }} />
              </div>
            )}
          </div>
        )}

        {notices}

        <div className="flex flex-wrap gap-2" aria-label="Chọn câu để chấm">
          {e.questions.map((item, i) => (
            <button type="button" key={item.id} onClick={() => setQIndex(i)} aria-pressed={i === qIndex}
              className={"rounded-xl border px-3 py-2 text-sm font-bold " + (i === qIndex ? "bg-slate-900 border-slate-900 text-white" : s.reviewed.includes(item.id) ? "bg-emerald-50 border-emerald-200 text-emerald-800" : "bg-white border-slate-200 text-slate-700")}>
              Câu {i + 1}: {fmt(questionScore(item, s.grades[item.id]))}/{fmt(item.points)}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
          <div className="lg:sticky lg:top-4 min-w-0"><PaperViewer images={s.pages.map((p) => p.data)} /></div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4 min-w-0">
            <div className="flex justify-between gap-2">
              <h3 className="text-lg font-extrabold">Câu {qIndex + 1}</h3>
              <span className="font-extrabold text-indigo-700">{fmt(questionScore(q, g))}/{fmt(q.points)} điểm</span>
            </div>
            <div className="text-sm leading-relaxed overflow-x-auto"><MathText text={q.prompt} /></div>
            <details key={q.id + s.mode} className="rounded-xl bg-slate-50 p-3 text-sm" open={s.mode === "offline"}>
              <summary className="font-bold cursor-pointer">Lời giải mẫu</summary>
              <ol className="list-decimal pl-5 mt-2 space-y-2">{q.steps.map((st, i) => <li key={i}><MathText text={st} /></li>)}</ol>
              <p className="mt-2"><strong>Đáp án: </strong><MathText text={q.answer} /></p>
            </details>

            {g.transcription && <div className="rounded-xl bg-sky-50 p-3 text-sm"><strong>Nội dung AI đọc được: </strong><MathText text={g.transcription} /></div>}
            {g.errorStep && <div className="rounded-xl bg-rose-50 p-3 text-sm text-rose-800"><strong>Bước cần sửa: </strong><MathText text={g.errorStep} /></div>}

            <fieldset disabled={!canEdit} className="space-y-2 disabled:opacity-60">
              <legend className="font-extrabold text-sm mb-2">Barem chấm điểm — đánh dấu các ý đạt</legend>
              {q.rubric.map((c) => {
                const checked = g.awarded.includes(c.id);
                return (
                  <label key={c.id} className={"flex items-start gap-3 rounded-xl border p-3 text-sm cursor-pointer " + (checked ? "border-emerald-300 bg-emerald-50" : "border-slate-200")}>
                    <input type="checkbox" className="mt-1 w-4 h-4 shrink-0 accent-emerald-600" checked={checked}
                      onChange={() => setGrade(q.id, (old) => ({
                        ...old,
                        awarded: old.awarded.includes(c.id) ? old.awarded.filter((id) => id !== c.id) : [...old.awarded, c.id]
                      }))} />
                    <span className="flex-1 min-w-0 overflow-x-auto"><MathText text={c.label} /></span>
                    <span className="font-bold whitespace-nowrap">{fmt(c.points)} đ</span>
                  </label>
                );
              })}
              <div className="flex flex-wrap gap-2 pt-1">
                <button type="button" className="text-xs font-bold text-indigo-700 hover:underline" onClick={() => setGrade(q.id, (old) => ({ ...old, awarded: q.rubric.map((c) => c.id) }))}>Cho điểm toàn bộ câu</button>
                <span className="text-slate-300">|</span>
                <button type="button" className="text-xs font-bold text-slate-600 hover:underline" onClick={() => setGrade(q.id, (old) => ({ ...old, awarded: [] }))}>Bỏ chọn tất cả</button>
              </div>
              <label className="block text-sm font-bold pt-2">Nhận xét câu {qIndex + 1}
                <textarea className={field + " mt-1 font-normal"} rows={2} maxLength={2000} value={g.comment}
                  onChange={(ev) => setGrade(q.id, (old) => ({ ...old, comment: ev.target.value }))} placeholder="Ghi lỗi sai hoặc hướng sửa cho học sinh…" />
              </label>
            </fieldset>

            <div className="flex flex-wrap justify-between gap-2 border-t border-slate-100 pt-4">
              <button type="button" className={secondary} disabled={qIndex === 0} onClick={() => setQIndex(qIndex - 1)}>Câu trước</button>
              <button type="button" className={primary} disabled={!canEdit} onClick={() => {
                setError("");
                update((x) => x.reviewed.includes(q.id) ? x : { ...x, reviewed: [...x.reviewed, q.id] });
                if (qIndex < e.questions.length - 1) setQIndex(qIndex + 1);
              }}>{qIndex < e.questions.length - 1 ? "Xác nhận & câu tiếp theo" : reviewed ? "Đã xác nhận câu này" : "Xác nhận câu này"}</button>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-3">
          <label className="block text-sm font-bold">Nhận xét chung
            <textarea className={field + " mt-1 font-normal"} rows={3} maxLength={4000} disabled={locked} value={s.comment}
              onChange={(ev) => update((x) => ({ ...x, comment: ev.target.value }))} placeholder="Nhận xét của phụ huynh hoặc giáo viên…" />
          </label>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-slate-600">Đã xác nhận {s.reviewed.length}/{e.questions.length} câu. Các câu chưa đạt đủ điểm sẽ được thêm vào Sổ tay câu sai.</p>
            <button type="button" className={primary} disabled={locked || (s.mode === "ai" && !s.aiDone)} onClick={save}>
              <Save className="w-4 h-4" /> {saving ? "Đang lưu…" : "Lưu kết quả vào lịch sử"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
