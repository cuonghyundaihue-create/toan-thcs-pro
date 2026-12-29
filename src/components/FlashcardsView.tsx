import React, { useRef, useState } from "react";
import { ArrowLeft, BookOpen, CheckCircle2, Dumbbell, Eye, Layers, RotateCcw } from "lucide-react";
import type { Flashcard, Grade, UserProfile } from "../types";
import { defaultFlashcardScope, flashcardsFor } from "../data/flashcards";
import { getChapterById, getChaptersByGrade } from "../data/curriculum";
import { CardMode, readCardProgress, selectCards, summarizeCards } from "../engine/flashcards";
import { MathText } from "../components/MathText";

interface Props {
  user: UserProfile;
  initialGrade: Grade;
  initialScope?: string;
  onClose: (grade: Grade) => void;
  onRate: (id: string, remembered: boolean) => Promise<void>;
  onOpenLesson: (grade: Grade, chapterId: string) => void;
  onPractice: (grade: Grade, chapterId: string) => void;
}

interface Session {
  queue: string[];
  index: number;
  results: Record<string, boolean>;
}

const formatDay = (day: string) => day.split("-").reverse().join("/");

export const FlashcardsView: React.FC<Props> = ({ user, initialGrade, initialScope, onClose, onRate, onOpenLesson, onPractice }) => {
  const [grade, setGrade] = useState<Grade>(initialGrade);
  const [scope, setScope] = useState<string>(initialScope || defaultFlashcardScope(initialGrade));
  const [size, setSize] = useState<number>(10);
  const [session, setSession] = useState<Session | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const lock = useRef(false);

  const cards = flashcardsFor(grade, scope);
  const summary = summarizeCards(cards, user.flashcards);
  const today = selectCards(cards, user.flashcards, "today");
  const weak = selectCards(cards, user.flashcards, "weak");
  const byId = new Map(cards.map((c) => [c.id, c]));

  const start = (mode: CardMode, custom?: Flashcard[]) => {
    const selected = custom || selectCards(cards, user.flashcards, mode);
    const limited = !custom && size > 0 ? selected.slice(0, size) : selected;
    if (limited.length === 0) return;
    setSession({ queue: limited.map((c) => c.id), index: 0, results: {} });
    setRevealed(false);
    setError("");
  };

  const current = session ? byId.get(session.queue[session.index]) : undefined;

  const rate = async (remembered: boolean) => {
    if (!session || !current || !revealed || lock.current) return;
    lock.current = true;
    setSaving(true);
    setError("");
    try {
      await onRate(current.id, remembered);
      const queue = [...session.queue];
      // Thẻ chưa nhớ quay lại một lần ở cuối lượt học.
      if (!remembered && queue.filter((id) => id === current.id).length === 1) queue.push(current.id);
      setSession({
        ...session,
        queue,
        index: session.index + 1,
        results: { ...session.results, [current.id]: remembered }
      });
      setRevealed(false);
    } catch {
      setError("Chưa lưu được kết quả thẻ này. Em hãy thử lại; thẻ vẫn đang mở ở đây.");
    } finally {
      lock.current = false;
      setSaving(false);
    }
  };

  const changeGrade = (g: Grade) => {
    setGrade(g);
    setScope(defaultFlashcardScope(g));
    setSession(null);
    setError("");
  };

  const secondary = "inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-50 transition disabled:opacity-50 disabled:cursor-not-allowed";
  const primary = "inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 text-white text-sm font-bold hover:bg-indigo-700 transition disabled:opacity-50 disabled:cursor-not-allowed";

  const resultValues = session ? Object.values(session.results) : [];
  const rememberedCount = resultValues.filter(Boolean).length;
  const forgotten = session
    ? Object.keys(session.results).filter((id) => !session.results[id]).map((id) => byId.get(id)).filter((c): c is Flashcard => Boolean(c))
    : [];

  return (
    <div className="space-y-5" data-testid="flashcards">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button type="button" disabled={saving} className={secondary} onClick={() => onClose(grade)}>
          <ArrowLeft className="w-4 h-4" /> Quay lại lộ trình
        </button>
        {!session && (
          <div className="inline-flex rounded-2xl bg-white border border-slate-200 p-1 shadow-sm">
            {([6, 7, 8, 9] as Grade[]).map((g) => (
              <button type="button" key={g} aria-pressed={grade === g} onClick={() => changeGrade(g)}
                className={"px-3 sm:px-4 py-2 rounded-xl text-sm font-bold transition " + (grade === g ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100")}>
                Lớp {g}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="rounded-3xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm">
        <h2 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
          <Layers className="w-6 h-6 text-indigo-600 shrink-0" /> Thẻ ghi nhớ Lớp {grade}
        </h2>
        <p className="text-sm text-slate-600 mt-2 leading-relaxed">
          Đọc câu hỏi, tự trả lời rồi mới xem đáp án. Thẻ chưa nhớ sẽ được ưu tiên; thẻ đã nhớ hẹn ôn lại sau 1, 3, 7, 14 và 30 ngày.
        </p>

        {!session && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
            <label className="sm:col-span-2 text-xs font-bold text-slate-600">
              Phạm vi ôn tập
              <select aria-label="Phạm vi ôn tập" value={scope} onChange={(e) => setScope(e.target.value)}
                className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800">
                {grade === 7 && <option value="final1">Cuối kỳ 1 lớp 7 (chương 1, 2, 4, 5)</option>}
                <option value="all">Tất cả các chương lớp {grade}</option>
                {getChaptersByGrade(grade).map((ch) => (
                  <option key={ch.id} value={ch.id}>Chương {ch.order}: {ch.title}</option>
                ))}
              </select>
            </label>
            <label className="text-xs font-bold text-slate-600">
              Số thẻ mỗi lượt
              <select aria-label="Số thẻ mỗi lượt" value={size} onChange={(e) => setSize(Number(e.target.value))}
                className="mt-1 block w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-800">
                <option value={5}>5 thẻ</option>
                <option value={10}>10 thẻ</option>
                <option value={0}>Tất cả thẻ</option>
              </select>
            </label>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
          {[
            { key: "total", label: "Tổng số thẻ", value: summary.total, cls: "bg-slate-50 text-slate-800 border-slate-200" },
            { key: "remembered", label: "Đã nhớ, chưa đến hạn", value: summary.remembered, cls: "bg-emerald-50 text-emerald-800 border-emerald-200" },
            { key: "review", label: "Cần ôn hôm nay", value: summary.review, cls: "bg-amber-50 text-amber-800 border-amber-200" },
            { key: "new", label: "Chưa học", value: summary.new, cls: "bg-indigo-50 text-indigo-800 border-indigo-200" }
          ].map((s) => (
            <div key={s.key} data-testid={"card-count-" + s.key} className={"rounded-xl border p-3 " + s.cls}>
              <div className="text-2xl font-extrabold">{s.value}</div>
              <div className="text-xs font-semibold mt-0.5">{s.label}</div>
            </div>
          ))}
        </div>
      </div>

      {!session && (
        <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-sm space-y-4">
          <h3 className="text-base font-extrabold text-slate-900">Bắt đầu ôn tập</h3>
          {scope === "final1" && (
            <p className="text-xs text-slate-600">Phạm vi này theo các chương của kho đề Cuối kỳ 1 lớp 7 trong ứng dụng. Nếu lớp em học thêm đa thức, hãy chọn thêm chương 3 hoặc chọn tất cả các chương.</p>
          )}
          {today.length === 0 && cards.length > 0 && (
            <p className="text-sm text-emerald-700 font-semibold">Em đã ôn xong các thẻ cần học hôm nay trong phạm vi này. Em vẫn có thể ôn lại tất cả trước ngày thi.</p>
          )}
          <div className="flex flex-wrap gap-3">
            <button type="button" className={primary} disabled={today.length === 0} onClick={() => start("today")}>
              <Layers className="w-4 h-4" /> Ôn hôm nay ({today.length})
            </button>
            <button type="button" className={secondary} disabled={weak.length === 0} onClick={() => start("weak")}>
              <RotateCcw className="w-4 h-4" /> Chỉ thẻ chưa nhớ ({weak.length})
            </button>
            <button type="button" className={secondary} disabled={cards.length === 0} onClick={() => start("all")}>
              <BookOpen className="w-4 h-4" /> Ôn lại từ đầu ({cards.length})
            </button>
          </div>
          <p className="text-xs text-slate-500">Kết quả tự đánh giá chỉ dùng để sắp xếp lịch ôn, không cộng XP và không thay đổi điểm bài kiểm tra.</p>

          <details className="border-t border-slate-100 pt-4">
            <summary className="cursor-pointer text-sm font-bold text-indigo-700">Xem danh sách và lịch ôn của các thẻ</summary>
            <ul className="mt-3 divide-y divide-slate-100">
              {cards.map((card) => {
                const p = readCardProgress(user.flashcards, card.id);
                const status = !p ? "Chưa học" : !p.remembered ? "Chưa nhớ" : "Hẹn ôn " + formatDay(p.due);
                return (
                  <li key={card.id} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-sm">
                    <span className="text-slate-800"><span className="text-slate-500">Chương {getChapterById(card.chapterId)?.order} · </span>{card.title}</span>
                    <span className={"text-xs font-semibold " + (p && !p.remembered ? "text-amber-700" : "text-slate-500")}>{status}</span>
                  </li>
                );
              })}
            </ul>
          </details>
        </div>
      )}

      {session && current && (
        <div className="max-w-3xl mx-auto rounded-3xl bg-white border border-indigo-200 p-5 sm:p-8 shadow-sm space-y-5" data-testid="active-card" data-card-id={current.id}>
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-bold text-indigo-700" data-testid="card-position">Thẻ {session.index + 1} / {session.queue.length}</span>
            <button type="button" disabled={saving} onClick={() => { setSession(null); setRevealed(false); setError(""); }}
              className="text-xs font-bold text-slate-500 hover:text-slate-800 underline disabled:opacity-50">
              Dừng và lưu tiến độ
            </button>
          </div>
          <div className="h-2 bg-slate-100 rounded-full overflow-hidden" role="progressbar" aria-label="Tiến độ lượt ôn"
            aria-valuemin={0} aria-valuemax={session.queue.length} aria-valuenow={session.index}>
            <div className="h-full bg-indigo-600 transition-all" style={{ width: (session.index / session.queue.length) * 100 + "%" }} />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Lớp {current.grade} · {getChapterById(current.chapterId)?.title}</div>
            <h3 className="text-xl font-extrabold text-slate-900 mt-1">{current.title}</h3>
            <div className="mt-4 min-h-[80px] rounded-2xl bg-indigo-50 p-4 sm:p-5 text-base font-semibold text-slate-900 leading-relaxed break-words">
              <MathText text={current.question} />
            </div>
          </div>

          {!revealed ? (
            <div className="text-center space-y-3">
              <p className="text-sm text-slate-500">Em hãy thử nói hoặc viết câu trả lời trước khi mở đáp án.</p>
              <button type="button" className={primary} onClick={() => setRevealed(true)}>
                <Eye className="w-4 h-4" /> Xem đáp án
              </button>
            </div>
          ) : (
            <div className="space-y-3" data-testid="card-answer" aria-live="polite">
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 text-sm sm:text-base text-slate-800 leading-relaxed break-words overflow-x-auto">
                <div className="text-xs font-extrabold text-emerald-800 mb-1">Đáp án</div>
                <MathText text={current.answer} />
              </div>
              {current.example && (
                <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-sm text-slate-700 leading-relaxed break-words overflow-x-auto">
                  <div className="text-xs font-extrabold text-slate-800 mb-1">Ví dụ</div>
                  <MathText text={current.example} />
                </div>
              )}
              {current.warning && (
                <div className="rounded-2xl bg-amber-50 border border-amber-200 p-4 text-sm text-amber-900 leading-relaxed break-words overflow-x-auto">
                  <div className="text-xs font-extrabold mb-1">Lưu ý</div>
                  <MathText text={current.warning} />
                </div>
              )}
              {error && <p role="alert" className="text-sm font-semibold text-rose-700">{error}</p>}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button type="button" disabled={saving} onClick={() => rate(false)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-sm font-bold transition disabled:opacity-50">
                  <RotateCcw className="w-4 h-4" /> Chưa nhớ
                </button>
                <button type="button" disabled={saving} onClick={() => rate(true)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold transition disabled:opacity-50">
                  <CheckCircle2 className="w-4 h-4" /> Đã nhớ
                </button>
              </div>
            </div>
          )}
          <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-slate-100 pt-4">
            <button type="button" disabled={saving} onClick={() => onOpenLesson(current.grade, current.chapterId)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 hover:underline disabled:opacity-50">
              <BookOpen className="w-4 h-4" /> Xem bài học chương này
            </button>
            <button type="button" disabled={saving} onClick={() => onPractice(current.grade, current.chapterId)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-700 hover:underline disabled:opacity-50">
              <Dumbbell className="w-4 h-4" /> Luyện tập chương này
            </button>
          </div>
        </div>
      )}

      {session && !current && (
        <div className="max-w-3xl mx-auto rounded-3xl bg-white border border-slate-200 p-5 sm:p-8 shadow-sm space-y-4 text-center" data-testid="flashcards-done">
          <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
          <h3 className="text-xl font-extrabold text-slate-900">Đã hoàn thành lượt ôn</h3>
          <p className="text-sm text-slate-700">
            Em đã ôn {resultValues.length} thẻ khác nhau: {rememberedCount} thẻ đã nhớ và {forgotten.length} thẻ chưa nhớ ở lần đánh giá cuối.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {forgotten.length > 0 && (
              <button type="button" className={primary} onClick={() => start("weak", forgotten)}>
                <RotateCcw className="w-4 h-4" /> Ôn lại {forgotten.length} thẻ chưa nhớ
              </button>
            )}
            <button type="button" className={secondary} onClick={() => setSession(null)}>Về danh sách thẻ</button>
          </div>
        </div>
      )}
    </div>
  );
};
