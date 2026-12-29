import React from "react";
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookMarked,
  BookOpen,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  Flame,
  Sparkles,
  Target,
  TrendingUp
} from "lucide-react";
import { Grade, StudentEvaluation, UserProfile } from "../types";
import { computeLevel } from "../engine/analytics";
import { DAILY_SIZE } from "../engine/daily";
import { todayStr } from "../services/storage";

interface DashboardPageProps {
  user: UserProfile;
  evaluation: StudentEvaluation;
  activeMistakeCount?: number;
  onNavigate: (tab: string, payload?: { grade?: Grade; chapterId?: string; drilldown?: string; flashcards?: boolean }) => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ user, evaluation, activeMistakeCount = 0, onNavigate }) => {
  const lvl = computeLevel(user.xp);
  const goalPct = Math.min(100, Math.round((evaluation.todayStudyMinutes / Math.max(1, user.dailyGoalMinutes)) * 100));

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-indigo-600 via-blue-600 to-indigo-700 text-white p-6 lg:p-7 shadow-lg relative overflow-hidden">
        <div className="absolute right-0 top-0 w-72 h-72 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/4 blur-2xl" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="inline-flex items-center gap-2 bg-white/15 px-3 py-1 rounded-full text-xs font-bold mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" /> Toán Lớp {user.grade} — Chương trình GDPT 2018
            </div>
            <h2 className="text-2xl lg:text-3xl font-extrabold tracking-tight">
              Chào mừng trở lại, {user.fullName}!
            </h2>
            <p className="text-indigo-100 text-sm mt-2 max-w-2xl leading-relaxed">{evaluation.overallComment}</p>
            <div className="flex flex-wrap items-center gap-3 mt-5">
              <button
                onClick={() => onNavigate("daily")}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-300 hover:bg-amber-200 text-slate-900 font-extrabold text-sm shadow-sm transition"
              >
                <CalendarCheck className="w-4 h-4" />
                {user.lastDailyDate === todayStr() ? "Đã xong bài hôm nay, học thêm" : `Bài học hôm nay (${DAILY_SIZE} câu)`}
              </button>
              <button
                onClick={() =>
                  onNavigate("curriculum", { grade: user.grade, chapterId: evaluation.recommendedChapterId || undefined })
                }
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-indigo-700 font-bold text-sm hover:bg-indigo-50 shadow-sm transition"
              >
                <BookOpen className="w-4 h-4" /> Tiếp tục lộ trình học
              </button>
              <button
                onClick={() => onNavigate("exam", { grade: user.grade })}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-500/40 hover:bg-indigo-500/60 border border-white/25 text-white font-bold text-sm transition"
              >
                <ClipboardCheck className="w-4 h-4" /> Làm bài kiểm tra 15 phút
              </button>
              {activeMistakeCount > 0 && (
                <button
                  onClick={() => onNavigate("mistakes")}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/90 hover:bg-rose-500 border border-rose-300/40 text-white font-bold text-sm shadow-sm transition"
                >
                  <BookMarked className="w-4 h-4" /> Ôn Sổ tay câu sai ({activeMistakeCount})
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-4 bg-white/15 backdrop-blur-md rounded-2xl p-4 border border-white/20 shrink-0">
            <div className="text-center px-3 border-r border-white/20">
              <div className="flex items-center justify-center gap-1 text-amber-300 font-extrabold text-2xl">
                <Flame className="w-6 h-6 fill-amber-300" /> {user.streakDays}
              </div>
              <div className="text-[11px] font-semibold text-indigo-100 mt-0.5">Ngày liên tiếp</div>
            </div>
            <div className="px-2 min-w-[140px]">
              <div className="flex items-center justify-between text-xs font-bold">
                <span>Cấp độ {lvl.level}</span>
                <span className="text-amber-200">{user.xp} XP</span>
              </div>
              <div className="mt-2 h-2 rounded-full bg-white/20 overflow-hidden">
                <div className="h-full bg-amber-300 rounded-full transition-all" style={{ width: `${lvl.progressPct}%` }} />
              </div>
              <div className="text-[11px] text-indigo-100 mt-1">
                Còn {lvl.nextLevelXp - lvl.currentLevelXp} XP lên Cấp {lvl.level + 1}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <button type="button" onClick={() => onNavigate("lab")}
          className="text-left rounded-2xl bg-white border border-indigo-200 p-4 shadow-sm hover:border-indigo-400 hover:shadow-md transition flex items-center justify-between gap-3">
          <span>
            <span className="block text-sm font-extrabold text-indigo-700">Phòng thí nghiệm Toán <span className="ml-1 text-[11px] bg-indigo-100 rounded-full px-2 py-0.5">Mới</span></span>
            <span className="block text-xs text-slate-600 mt-1">Kéo hình học và thay đổi đồ thị để khám phá kiến thức.</span>
          </span>
          <ArrowRight className="w-4 h-4 text-indigo-600 shrink-0" />
        </button>
        <button type="button" onClick={() => onNavigate("report")}
          className="text-left rounded-2xl bg-white border border-slate-200 p-4 shadow-sm hover:border-indigo-400 hover:shadow-md transition flex items-center justify-between gap-3">
          <span>
            <span className="block text-sm font-extrabold text-indigo-700">Báo cáo cho phụ huynh <span className="ml-1 text-[11px] bg-indigo-100 rounded-full px-2 py-0.5">Mới</span></span>
            <span className="block text-xs text-slate-600 mt-1">Xem tiến độ tuần, tháng và xuất báo cáo PDF.</span>
          </span>
          <ArrowRight className="w-4 h-4 text-indigo-600 shrink-0" />
        </button>
      </div>

      <button type="button" onClick={() => onNavigate("curriculum", { grade: user.grade, flashcards: true })}
        className="w-full text-left rounded-2xl bg-white border border-indigo-200 p-4 shadow-sm hover:border-indigo-400 hover:shadow-md transition flex items-center justify-between gap-3">
        <span>
          <span className="block text-sm font-extrabold text-indigo-700">
            {user.grade === 7 ? "Thẻ ghi nhớ ôn Cuối kỳ 1 lớp 7" : "Thẻ ghi nhớ công thức lớp " + user.grade}
            <span className="ml-1 text-[11px] bg-indigo-100 rounded-full px-2 py-0.5">Mới</span>
          </span>
          <span className="block text-xs text-slate-600 mt-1">Tự kiểm tra trí nhớ bằng cách trả lời trước, xem đáp án sau. Thẻ chưa nhớ sẽ được ôn lại trước.</span>
        </span>
        <ArrowRight className="w-4 h-4 text-indigo-600 shrink-0" />
      </button>

      {/* 4 Clickable KPI Cards (Có tổng là có chi tiết) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {[
          {
            label: "Điểm trung bình",
            value: `${evaluation.averageScore10}/10`,
            sub: `Từ ${evaluation.totalSubmissions} bài đã nộp • Bấm xem chi tiết`,
            icon: Award,
            color: "indigo",
            drilldown: "submissions"
          },
          {
            label: "Tỷ lệ chính xác",
            value: `${evaluation.overallAccuracy}%`,
            sub: `${evaluation.totalCorrect}/${evaluation.totalQuestionsAnswered} câu đúng • Bấm xem câu sai`,
            icon: CheckCircle2,
            color: "emerald",
            drilldown: "wrong"
          },
          {
            label: "Bài kiểm tra định kỳ",
            value: `${evaluation.totalExams} đề`,
            sub: "Gồm 15p, 45p, 60p & tự luận viết tay",
            icon: ClipboardCheck,
            color: "sky",
            drilldown: "exams"
          },
          {
            label: "Mục tiêu học hôm nay",
            value: `${evaluation.todayStudyMinutes}/${user.dailyGoalMinutes} phút`,
            sub: `Hoàn thành ${goalPct}% mục tiêu mỗi ngày`,
            icon: Target,
            color: "amber",
            drilldown: "submissions"
          }
        ].map((card, i) => (
          <button
            key={i}
            onClick={() => onNavigate("evaluation", { drilldown: card.drilldown })}
            className="text-left group rounded-2xl bg-white border border-slate-200 p-5 shadow-sm hover:shadow-md hover:border-indigo-300 transition"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">{card.label}</span>
              <div className={`w-9 h-9 rounded-xl bg-${card.color}-50 text-${card.color}-600 flex items-center justify-center`}>
                <card.icon className="w-5 h-5" />
              </div>
            </div>
            <div className="text-2xl font-extrabold text-slate-900 mt-2">{card.value}</div>
            <div className="text-xs text-slate-500 mt-1 flex items-center justify-between">
              <span>{card.sub}</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-0.5 transition shrink-0" />
            </div>
          </button>
        ))}
      </div>

      {/* Chapter mastery & Weak-topic quick action */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-extrabold text-slate-900">Tiến độ các chương Toán Lớp {user.grade}</h3>
              <p className="text-xs text-slate-500">Bấm vào từng chương để học lý thuyết hoặc luyện bài tập ngay</p>
            </div>
            <button
              onClick={() => onNavigate("curriculum", { grade: user.grade })}
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800"
            >
              Xem đủ 4 khối →
            </button>
          </div>
          <div className="space-y-3">
            {evaluation.chapterMasteries.map((ch) => {
              const badge =
                ch.status === "mastered"
                  ? { text: "Thành thạo", cls: "bg-emerald-100 text-emerald-800" }
                  : ch.status === "proficient"
                    ? { text: "Khá tốt", cls: "bg-sky-100 text-sky-800" }
                    : ch.status === "practicing"
                      ? { text: "Đang rèn", cls: "bg-amber-100 text-amber-800" }
                      : { text: "Chưa học", cls: "bg-slate-100 text-slate-600" };
              return (
                <div
                  key={ch.chapterId}
                  onClick={() => onNavigate("curriculum", { grade: ch.grade, chapterId: ch.chapterId })}
                  className="p-3.5 rounded-xl border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/40 cursor-pointer transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-bold text-sm text-slate-800">{ch.chapterTitle}</div>
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${badge.cls}`}>{badge.text}</span>
                  </div>
                  <div className="mt-2 flex items-center gap-3">
                    <div className="flex-1 h-2 rounded-full bg-slate-100 overflow-hidden">
                      <div
                        className="h-full bg-indigo-600 rounded-full transition-all"
                        style={{ width: `${Math.max(ch.lessonCompleted ? 20 : 0, ch.accuracy)}%` }}
                      />
                    </div>
                    <span className="text-xs font-bold text-slate-600 w-24 text-right">
                      {ch.attemptsCount > 0 ? `${ch.accuracy}% (${ch.correctCount}/${ch.attemptsCount})` : "Chưa làm bài"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-4">
          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-600" /> Điểm mạnh nổi bật
            </h3>
            {evaluation.strengths.length > 0 ? (
              <div className="mt-3 space-y-2.5">
                {evaluation.strengths.map((s) => (
                  <div key={s.chapterId} className="rounded-xl bg-emerald-50 border border-emerald-100 p-3">
                    <div className="text-sm font-bold text-emerald-900">{s.title}</div>
                    <div className="text-xs text-emerald-700 mt-0.5">{s.note}</div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 mt-2">
                Hoàn thành thêm ít nhất 1 bài luyện tập đạt ≥ 75% để ghi nhận điểm mạnh của bạn.
              </p>
            )}
          </div>

          <div className="rounded-2xl bg-white border border-slate-200 p-5 shadow-sm">
            <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" /> Kiến thức cần củng cố ngay
            </h3>
            {evaluation.weaknesses.length > 0 ? (
              <div className="mt-3 space-y-3">
                {evaluation.weaknesses.map((w) => (
                  <div key={w.chapterId} className="rounded-xl bg-amber-50 border border-amber-200/80 p-3.5">
                    <div className="text-sm font-bold text-amber-950">{w.title}</div>
                    <div className="text-xs text-amber-800 mt-1">{w.note}</div>
                    <button
                      onClick={() => onNavigate("practice", { grade: user.grade, chapterId: w.chapterId })}
                      className="mt-2.5 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition"
                    >
                      Luyện tập khắc phục ngay <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="mt-3 rounded-xl bg-slate-50 border border-slate-200 p-3.5 text-xs text-slate-600">
                Hiện chưa phát hiện lỗ hổng nghiêm trọng! Hãy thử sức với bài tập mức <strong>Vận dụng cao</strong> hoặc <strong>Đề 45 phút</strong>.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
