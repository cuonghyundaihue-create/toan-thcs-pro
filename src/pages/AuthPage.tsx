import React, { useState } from "react";
import { BookOpen, CheckCircle2, GraduationCap, KeyRound, Lock, PenTool, Sparkles, Trophy, User, UserPlus } from "lucide-react";
import { Grade } from "../types";

interface AuthPageProps {
  onLogin: (username: string, password: string) => Promise<string | null>;
  onRegister: (data: {
    fullName: string;
    username: string;
    password: string;
    grade: Grade;
    dailyGoalMinutes: number;
  }) => Promise<string | null>;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onLogin, onRegister }) => {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [grade, setGrade] = useState<Grade>(8);
  const [dailyGoal, setDailyGoal] = useState(30);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const err =
        mode === "login"
          ? await onLogin(username, password)
          : await onRegister({ fullName, username, password, grade, dailyGoalMinutes: dailyGoal });
      if (err) setError(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setError(null);
    setUsername("hocsinh");
    setPassword("123456");
    setLoading(true);
    try {
      const err = await onLogin("hocsinh", "123456");
      if (err) setError(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-950 via-indigo-900 to-slate-900 flex items-center justify-center p-6">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 rounded-3xl overflow-hidden shadow-2xl bg-white border border-white/10">
        {/* Left brand panel */}
        <div className="lg:col-span-6 bg-gradient-to-br from-indigo-600 via-blue-600 to-emerald-600 p-8 lg:p-10 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -right-12 -top-12 w-56 h-56 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -left-10 bottom-10 w-44 h-44 rounded-full bg-emerald-300/20 blur-2xl" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-2.5 bg-white/15 backdrop-blur-md px-3.5 py-1.5 rounded-full text-xs font-bold tracking-wide mb-6">
              <Sparkles className="w-4 h-4 text-amber-300" /> PHIÊN BẢN WINDOWS v1.0.11 • TỰ ĐỘNG CẬP NHẬT
            </div>
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-white text-indigo-700 flex items-center justify-center shadow-lg">
                <GraduationCap className="w-7 h-7" />
              </div>
              <div>
                <h1 className="text-3xl font-extrabold tracking-tight">Toán THCS Pro</h1>
                <p className="text-indigo-100 text-sm font-medium">Lộ trình Toán Lớp 6, 7, 8, 9 — GDPT 2018</p>
              </div>
            </div>
            <p className="text-indigo-50/90 text-sm leading-relaxed mt-4">
              Phần mềm học Toán cấp 2 chuẩn sách giáo khoa mới, kết hợp tinh hoa từ Khan Academy, Duolingo Math và Brilliant: học lý thuyết trực quan, luyện hàng nghìn bài tập từ Dễ đến Rất khó, làm bài Tự luận & Viết tay ngay trên máy tính.
            </p>

            <div className="mt-7 space-y-3.5">
              {[
                { icon: BookOpen, title: "Đủ 4 khối Lớp 6–9 (20 chuyên đề)", desc: "Công thức KaTeX sắc nét, hình vẽ trực quan & bộ sinh đề không trùng lặp." },
                { icon: PenTool, title: "Kiểm tra định kỳ, Tự luận & Viết tay", desc: "Bảng viết tay vở ô ly/kẻ ngang, tải ảnh bài giải, chấm điểm rubric từng bước." },
                { icon: Trophy, title: "Đánh giá năng lực & Bảng xếp hạng", desc: "Chỉ rõ lỗ hổng kiến thức cần ôn ngay, tích điểm XP, chuỗi Streak và Huy hiệu." }
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3 bg-white/10 backdrop-blur-sm rounded-2xl p-3.5 border border-white/10">
                  <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center shrink-0">
                    <item.icon className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="text-sm font-bold">{item.title}</div>
                    <div className="text-xs text-indigo-100/90 mt-0.5">{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="relative z-10 mt-8 pt-4 border-t border-white/20 flex items-center justify-between text-xs text-indigo-100">
            <span>Lưu tiến độ offline an toàn trên máy</span>
            <span className="font-semibold">100% Tiếng Việt</span>
          </div>
        </div>

        {/* Right auth form */}
        <div className="lg:col-span-6 p-8 lg:p-10 flex flex-col justify-center bg-white">
          {/* Tabs */}
          <div className="flex rounded-xl bg-slate-100 p-1 mb-6">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError(null);
              }}
              className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition ${
                mode === "login" ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError(null);
              }}
              className={`flex-1 py-2.5 text-sm font-bold rounded-lg transition ${
                mode === "register" ? "bg-white text-indigo-700 shadow-sm" : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Tạo tài khoản mới
            </button>
          </div>

          {mode === "login" && (
            <div className="mb-5 rounded-2xl bg-indigo-50 border border-indigo-200/80 p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-indigo-800 flex items-center gap-1.5">
                  <KeyRound className="w-3.5 h-3.5" /> Tài khoản dùng thử có sẵn dữ liệu:
                </div>
                <div className="text-xs text-indigo-700 mt-1">
                  Tên đăng nhập: <strong className="font-mono bg-white px-1.5 py-0.5 rounded border border-indigo-200">hocsinh</strong> • Mật khẩu:{" "}
                  <strong className="font-mono bg-white px-1.5 py-0.5 rounded border border-indigo-200">123456</strong>
                </div>
              </div>
              <button
                type="button"
                onClick={handleDemoLogin}
                disabled={loading}
                className="shrink-0 px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition"
              >
                Vào học ngay
              </button>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "register" && (
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">Họ và tên học sinh</label>
                <div className="relative">
                  <UserPlus className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ví dụ: Nguyễn Minh Quân"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Tên đăng nhập</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Nhập tên đăng nhập (ví dụ: hocsinh)"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Mật khẩu (bảo mật PBKDF2)</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                />
              </div>
            </div>

            {mode === "register" && (
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Khối lớp đang học</label>
                  <select
                    value={grade}
                    onChange={(e) => setGrade(Number(e.target.value) as Grade)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-medium bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value={6}>Toán Lớp 6</option>
                    <option value={7}>Toán Lớp 7</option>
                    <option value={8}>Toán Lớp 8</option>
                    <option value={9}>Toán Lớp 9 (Ôn thi vào 10)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Mục tiêu mỗi ngày</label>
                  <select
                    value={dailyGoal}
                    onChange={(e) => setDailyGoal(Number(e.target.value))}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm font-medium bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value={15}>15 phút / ngày (Cơ bản)</option>
                    <option value={30}>30 phút / ngày (Tiêu chuẩn)</option>
                    <option value={45}>45 phút / ngày (Nâng cao)</option>
                    <option value={60}>60 phút / ngày (Luyện thi)</option>
                  </select>
                </div>
              </div>
            )}

            {error && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-lg shadow-indigo-200 transition disabled:opacity-60"
            >
              {loading ? "Đang xử lý..." : mode === "login" ? "Đăng nhập vào học" : "Tạo tài khoản & Bắt đầu học"}
            </button>
          </form>

          <div className="mt-6 flex items-center gap-2 text-xs text-slate-500 justify-center">
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            <span>Hỗ trợ nhiều tài khoản học sinh độc lập trên cùng một máy tính Windows</span>
          </div>
        </div>
      </div>
    </div>
  );
};
