import React, { useState } from "react";
import { ArrowLeft, BookOpen, CheckCircle2, ClipboardCheck, Clock, Dumbbell, Lightbulb, Sparkles } from "lucide-react";
import { Chapter, Grade, UserProfile } from "../types";
import { getChaptersByGrade } from "../data/curriculum";
import { MathText } from "../components/MathText";
import { GeometryDiagram } from "../components/GeometryDiagram";
import { labForChapter } from "./MathLabPage";
import { FlashcardsView } from "../components/FlashcardsView";
import { Layers } from "lucide-react";

interface CurriculumPageProps {
  user: UserProfile;
  initialGrade?: Grade;
  initialChapterId?: string;
  onCompleteLesson: (chapterId: string) => void;
  onStartPractice: (grade: Grade, chapterId: string) => void;
  onStartChapterExam: (grade: Grade, chapterId: string) => void;
  onOpenLab?: (chapterId: string) => void;
  initialFlashcards?: boolean;
  onRateFlashcard?: (id: string, remembered: boolean) => Promise<void>;
}

export const CurriculumPage: React.FC<CurriculumPageProps> = ({
  user,
  initialGrade,
  initialChapterId,
  onCompleteLesson,
  onStartPractice,
  onStartChapterExam,
  onOpenLab,
  initialFlashcards = false,
  onRateFlashcard
}) => {
  const [selectedGrade, setSelectedGrade] = useState<Grade>(initialGrade || user.grade);
  const chapters = getChaptersByGrade(selectedGrade);
  const [flashcards, setFlashcards] = useState<{ scope?: string } | null>(initialFlashcards ? {} : null);
  const [activeChapter, setActiveChapter] = useState<Chapter | null>(() => {
    if (initialChapterId) {
      return chapters.find((c) => c.id === initialChapterId) || null;
    }
    return null;
  });

  if (flashcards && onRateFlashcard) {
    return (
      <FlashcardsView
        user={user}
        initialGrade={selectedGrade}
        initialScope={flashcards.scope}
        onRate={onRateFlashcard}
        onClose={(g) => { setSelectedGrade(g); setFlashcards(null); setActiveChapter(null); }}
        onOpenLesson={(g, id) => {
          setSelectedGrade(g);
          setFlashcards(null);
          setActiveChapter(getChaptersByGrade(g).find((c) => c.id === id) || null);
        }}
        onPractice={onStartPractice}
      />
    );
  }

  if (activeChapter) {
    const isDone = user.completedChapterIds.includes(activeChapter.id);
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            onClick={() => setActiveChapter(null)}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-50"
          >
            <ArrowLeft className="w-4 h-4" /> Quay lại danh sách Lớp {activeChapter.grade}
          </button>
          <div className="flex flex-wrap items-center gap-2">
            {onRateFlashcard && (
              <button
                onClick={() => setFlashcards({ scope: activeChapter.id })}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 text-sm font-bold transition"
              >
                <Layers className="w-4 h-4" /> Thẻ ghi nhớ chương này
              </button>
            )}
            {onOpenLab && labForChapter(activeChapter.id) && (
              <button
                onClick={() => onOpenLab(activeChapter.id)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-sm font-bold transition"
              >
                Mở mô hình tương tác
              </button>
            )}
            <button
              onClick={() => onStartPractice(activeChapter.grade, activeChapter.id)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-sm transition"
            >
              <Dumbbell className="w-4 h-4" /> Luyện tập chương này
            </button>
            <button
              onClick={() => onStartChapterExam(activeChapter.grade, activeChapter.id)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold shadow-sm transition"
            >
              <ClipboardCheck className="w-4 h-4" /> Kiểm tra hết chương (15p)
            </button>
          </div>
        </div>

        {/* Chapter Hero */}
        <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800">
                  Lớp {activeChapter.grade} • Chương {activeChapter.order}
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-slate-700">
                  {activeChapter.strand}
                </span>
                <span className="inline-flex items-center gap-1 text-xs text-slate-500 font-medium">
                  <Clock className="w-3.5 h-3.5" /> ~{activeChapter.estimatedMinutes} phút
                </span>
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900 mt-2">{activeChapter.title}</h2>
              <p className="text-sm text-slate-600 mt-1">{activeChapter.subtitle}</p>
            </div>

            <button
              onClick={() => onCompleteLesson(activeChapter.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition ${
                isDone
                  ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                  : "bg-amber-500 hover:bg-amber-600 text-white shadow-sm"
              }`}
            >
              <CheckCircle2 className="w-4 h-4" />
              {isDone ? "Đã hoàn thành lý thuyết" : "Đánh dấu đã hiểu lý thuyết (+30 XP)"}
            </button>
          </div>
        </div>

        {/* Theory & Formulas */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-indigo-600" /> Kiến thức trọng tâm cần nhớ
            </h3>
            <ul className="space-y-3">
              {activeChapter.summaryPoints.map((pt, i) => (
                <li key={i} className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed bg-slate-50 rounded-xl p-3.5 border border-slate-100">
                  <span className="w-6 h-6 rounded-full bg-indigo-600 text-white text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                    {i + 1}
                  </span>
                  <MathText text={pt} />
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl bg-indigo-50/70 border border-indigo-200/80 p-5 space-y-3">
              <h3 className="text-base font-extrabold text-indigo-950 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-indigo-600" /> Bảng công thức chuẩn
              </h3>
              {activeChapter.keyFormulas.map((f, i) => (
                <div key={i} className="rounded-xl bg-white border border-indigo-100 p-3.5 shadow-sm">
                  <div className="text-xs font-bold text-indigo-700 mb-1.5">{f.name}</div>
                  <div className="text-slate-900 overflow-x-auto">
                    <MathText text={`$$${f.latex}$$`} />
                  </div>
                </div>
              ))}
            </div>

            {activeChapter.diagramId && (
              <div>
                <div className="text-xs font-bold text-slate-600 mb-1.5">Hình vẽ minh họa trực quan</div>
                <GeometryDiagram diagramId={activeChapter.diagramId} />
              </div>
            )}
          </div>
        </div>

        {/* Worked Examples */}
        <div className="rounded-2xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
          <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Lightbulb className="w-5 h-5 text-amber-500" /> Ví dụ mẫu giải chi tiết từng bước
          </h3>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {activeChapter.workedExamples.map((ex, i) => (
              <div key={i} className="rounded-2xl border border-slate-200 bg-slate-50/60 p-5 space-y-3">
                <div className="text-sm font-extrabold text-indigo-900">
                  Ví dụ {i + 1}: {ex.title}
                </div>
                <div className="text-sm font-medium text-slate-800 bg-white rounded-xl p-3 border border-slate-200">
                  <MathText text={ex.problem} />
                </div>
                <div className="space-y-2">
                  {ex.steps.map((st, idx) => (
                    <div key={idx} className="text-xs text-slate-700 flex items-start gap-2 leading-relaxed">
                      <span className="font-bold text-indigo-600 shrink-0">B{idx + 1}:</span>
                      <MathText text={st} />
                    </div>
                  ))}
                </div>
                <div className="pt-2 border-t border-slate-200 text-xs font-bold text-emerald-700">
                  Đáp số: <MathText text={ex.answer} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Lộ trình học Toán THCS (GDPT 2018)</h2>
          <p className="text-sm text-slate-500 mt-0.5">Đầy đủ 4 khối Lớp 6, 7, 8, 9 — Lý thuyết trực quan, ví dụ mẫu & bài kiểm tra hết chương</p>
        </div>

        {/* Grade Tabs */}
        <div className="inline-flex rounded-2xl bg-white border border-slate-200 p-1 shadow-sm">
          {([6, 7, 8, 9] as Grade[]).map((g) => (
            <button
              key={g}
              onClick={() => setSelectedGrade(g)}
              className={`px-4 py-2 rounded-xl text-sm font-bold transition ${
                selectedGrade === g
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              Lớp {g}
            </button>
          ))}
        </div>
      </div>

      {onRateFlashcard && (
        <div className="rounded-2xl bg-indigo-50 border border-indigo-200 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <h3 className="text-base font-extrabold text-indigo-950 flex items-center gap-2">
              <Layers className="w-5 h-5 text-indigo-600 shrink-0" />
              {selectedGrade === 7 ? "Thẻ ghi nhớ ôn Cuối kỳ 1 lớp 7" : "Thẻ ghi nhớ công thức lớp " + selectedGrade}
            </h3>
            <p className="text-sm text-slate-600 mt-1">Tự nhớ lại định nghĩa, công thức trước khi xem đáp án. Ứng dụng lưu riêng tiến độ của từng học sinh.</p>
          </div>
          <button type="button" onClick={() => setFlashcards({})}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold transition shrink-0">
            Mở thẻ ghi nhớ
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {chapters.map((ch) => {
          const isDone = user.completedChapterIds.includes(ch.id);
          return (
            <div
              key={ch.id}
              className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm hover:shadow-md hover:border-indigo-300 transition flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 text-xs font-extrabold">
                    Chương {ch.order}
                  </span>
                  {isDone ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-bold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Đã học lý thuyết
                    </span>
                  ) : (
                    <span className="text-xs font-medium text-slate-400">{ch.strand}</span>
                  )}
                </div>

                <h3 className="text-lg font-extrabold text-slate-900 leading-snug">{ch.title}</h3>
                <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">{ch.subtitle}</p>

                <div className="mt-4 flex items-center gap-3 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {ch.estimatedMinutes} phút
                  </span>
                  <span>•</span>
                  <span>{ch.keyFormulas.length} công thức</span>
                  <span>•</span>
                  <span>{ch.workedExamples.length} ví dụ mẫu</span>
                </div>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2">
                <button
                  onClick={() => setActiveChapter(ch)}
                  className="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition"
                >
                  Học lý thuyết
                </button>
                <button
                  onClick={() => onStartPractice(ch.grade, ch.id)}
                  className="px-3 py-2 rounded-xl bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 text-xs font-bold transition"
                >
                  Luyện tập
                </button>
                <button
                  onClick={() => onStartChapterExam(ch.grade, ch.id)}
                  className="px-3 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-bold transition"
                >
                  Thi 15p
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
