import React, { useState } from "react";
import { Award, Crown, Flame, Medal, Sparkles, Trophy } from "lucide-react";
import { Grade, SubmissionRecord, UserProfile } from "../types";
import { buildLeaderboard } from "../engine/analytics";

interface LeaderboardPageProps {
  users: UserProfile[];
  submissions: SubmissionRecord[];
  currentUser: UserProfile;
}

const BADGE_CATALOG = [
  { id: "first-step", name: "Khởi hành vững chắc", desc: "Tạo tài khoản và bắt đầu lộ trình Toán THCS", color: "bg-indigo-100 text-indigo-800" },
  { id: "streak-5", name: "Chuỗi 5 ngày liên tiếp", desc: "Duy trì thói quen học Toán 5 ngày không nghỉ", color: "bg-amber-100 text-amber-800" },
  { id: "algebra-star", name: "Ngôi sao Đại số", desc: "Đạt trên 85% độ chính xác ở chuyên đề Đại số", color: "bg-emerald-100 text-emerald-800" },
  { id: "exam-master", name: "Chinh phục phòng thi", desc: "Hoàn thành ít nhất 3 bài kiểm tra định kỳ", color: "bg-sky-100 text-sky-800" },
  { id: "handwriting-pro", name: "Vở sạch chữ đẹp", desc: "Nộp bài giải viết tay rõ ràng trên bảng vẽ", color: "bg-violet-100 text-violet-800" }
];

export const LeaderboardPage: React.FC<LeaderboardPageProps> = ({ users, submissions, currentUser }) => {
  const [period, setPeriod] = useState<"week" | "month" | "all">("week");
  const [gradeFilter, setGradeFilter] = useState<Grade | "all">("all");

  const entries = buildLeaderboard(users, submissions, currentUser.id, period, gradeFilter);
  const myIndex = entries.findIndex((e) => e.isCurrentUser);
  const myEntry = myIndex >= 0 ? entries[myIndex] : null;
  const aboveEntry = myIndex > 0 ? entries[myIndex - 1] : null;

  const getMetric = (e: (typeof entries)[number]) =>
    period === "week" ? e.weeklyXp : period === "month" ? e.monthlyXp : e.xp;

  const xpGap = myEntry && aboveEntry ? Math.max(1, getMetric(aboveEntry) - getMetric(myEntry) + 1) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900 flex items-center gap-2">
            <Trophy className="w-7 h-7 text-amber-500" /> Bảng xếp hạng người học
          </h2>
          <p className="text-sm text-slate-500 mt-0.5">
            Thi đua tích lũy XP, duy trì chuỗi ngày học (Streak) và chinh phục các huy hiệu Toán học
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1 shadow-sm text-xs font-bold">
            {[
              { id: "week" as const, label: "Tuần này" },
              { id: "month" as const, label: "Tháng này" },
              { id: "all" as const, label: "Tổng XP" }
            ].map((p) => (
              <button
                key={p.id}
                onClick={() => setPeriod(p.id)}
                className={`px-3.5 py-1.5 rounded-lg transition ${
                  period === p.id ? "bg-indigo-600 text-white" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <select
            value={gradeFilter}
            onChange={(e) => setGradeFilter(e.target.value === "all" ? "all" : (Number(e.target.value) as Grade))}
            className="rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 shadow-sm"
          >
            <option value="all">Tất cả Khối 6–9</option>
            <option value={6}>Khối Lớp 6</option>
            <option value={7}>Khối Lớp 7</option>
            <option value={8}>Khối Lớp 8</option>
            <option value={9}>Khối Lớp 9</option>
          </select>
        </div>
      </div>

      {/* Current User Rank Banner */}
      {myEntry && (
        <div className="rounded-3xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 text-white p-6 shadow-lg flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur-md flex items-center justify-center text-2xl font-black border border-white/25">
              #{myEntry.rank}
            </div>
            <div>
              <div className="text-xs font-bold text-indigo-100 uppercase">Thứ hạng hiện tại của bạn</div>
              <div className="text-xl font-extrabold">{myEntry.fullName}</div>
              <div className="text-xs text-indigo-100 mt-0.5">
                Lớp {myEntry.grade} • Cấp {myEntry.level} • {getMetric(myEntry)} XP • Chuỗi {myEntry.streakDays} ngày
              </div>
            </div>
          </div>
          <div className="rounded-2xl bg-white/15 px-4 py-3 text-xs font-semibold border border-white/20">
            {aboveEntry ? (
              <span>
                Chỉ cần thêm <strong className="text-amber-300 text-sm">{xpGap} XP</strong> để vượt qua{" "}
                <strong>{aboveEntry.fullName}</strong> (Hạng #{aboveEntry.rank})!
              </span>
            ) : (
              <span className="flex items-center gap-1.5 font-bold text-amber-300">
                <Crown className="w-4 h-4" /> Bạn đang giữ vị trí Quán quân #1!
              </span>
            )}
          </div>
        </div>
      )}

      {/* Top 3 Podium */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {entries.slice(0, 3).map((e, idx) => (
          <div
            key={e.id}
            className={`rounded-2xl border p-5 shadow-sm flex items-center gap-4 ${
              idx === 0
                ? "bg-amber-50/70 border-amber-300"
                : idx === 1
                  ? "bg-slate-50 border-slate-300"
                  : "bg-orange-50/60 border-orange-200"
            }`}
          >
            <div
              className="w-12 h-12 rounded-2xl text-white font-extrabold flex items-center justify-center text-lg shadow-sm shrink-0"
              style={{ backgroundColor: e.avatarColor }}
            >
              {idx === 0 ? <Crown className="w-6 h-6 text-amber-200" /> : `#${e.rank}`}
            </div>
            <div className="min-w-0">
              <div className="font-extrabold text-slate-900 truncate">
                {e.fullName} {e.isCurrentUser && "(Bạn)"}
              </div>
              <div className="text-xs text-slate-500">Lớp {e.grade} • Cấp {e.level}</div>
              <div className="mt-1 flex items-center gap-3 text-xs font-bold">
                <span className="text-indigo-700">{getMetric(e)} XP</span>
                <span className="text-amber-600 inline-flex items-center gap-0.5">
                  <Flame className="w-3.5 h-3.5" /> {e.streakDays}d
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Full Table + Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 rounded-2xl bg-white border border-slate-200 overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-extrabold text-slate-500 uppercase">
                <th className="py-3 px-4">Hạng</th>
                <th className="py-3 px-4">Học sinh</th>
                <th className="py-3 px-4">Khối</th>
                <th className="py-3 px-4">Điểm TB</th>
                <th className="py-3 px-4">Streak</th>
                <th className="py-3 px-4 text-right">Điểm XP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {entries.map((e) => (
                <tr
                  key={e.id}
                  className={e.isCurrentUser ? "bg-indigo-50/80 font-bold" : "hover:bg-slate-50"}
                >
                  <td className="py-3 px-4 font-extrabold text-slate-700">#{e.rank}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="w-8 h-8 rounded-full text-white text-xs font-extrabold flex items-center justify-center shrink-0"
                        style={{ backgroundColor: e.avatarColor }}
                      >
                        {e.fullName.charAt(0).toUpperCase()}
                      </span>
                      <div>
                        <div className="text-slate-900 flex items-center gap-1.5">
                          {e.fullName}
                          {e.isCurrentUser && (
                            <span className="px-1.5 py-0.5 rounded bg-indigo-600 text-white text-[10px] font-bold">
                              BẠN
                            </span>
                          )}
                          {!e.isLocalAccount && (
                            <span className="px-1.5 py-0.5 rounded bg-slate-100 text-slate-500 text-[10px] font-bold">
                              Bạn ảo
                            </span>
                          )}
                          {e.isLocalAccount && !e.isCurrentUser && (
                            <span className="px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                              Cùng máy
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-slate-400">@{e.username} • Cấp {e.level}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-xs font-semibold text-slate-600">Lớp {e.grade}</td>
                  <td className="py-3 px-4 text-xs font-bold text-emerald-700">{e.avgScore10}/10</td>
                  <td className="py-3 px-4 text-xs font-bold text-amber-600">{e.streakDays} ngày</td>
                  <td className="py-3 px-4 text-right font-extrabold text-indigo-700">{getMetric(e)} XP</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="lg:col-span-4 rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-3 h-fit">
          <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Medal className="w-5 h-5 text-indigo-600" /> Bộ sưu tập Huy hiệu
          </h3>
          <div className="space-y-2.5">
            {BADGE_CATALOG.map((b) => {
              const unlocked = currentUser.badges.includes(b.id);
              return (
                <div
                  key={b.id}
                  className={`rounded-xl p-3 border flex items-start gap-3 ${
                    unlocked ? "bg-white border-indigo-200 shadow-sm" : "bg-slate-50 border-slate-200 opacity-60"
                  }`}
                >
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${b.color}`}>
                    {unlocked ? <Sparkles className="w-4 h-4" /> : <Award className="w-4 h-4" />}
                  </div>
                  <div>
                    <div className="text-xs font-extrabold text-slate-900">{b.name}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{b.desc}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
