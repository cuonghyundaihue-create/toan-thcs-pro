import React, { useState } from "react";
import { CheckCircle2, CloudDownload, Key, RefreshCw, Save, Shield, Sparkles, User } from "lucide-react";
import { AppSettings, Grade, UpdateStatus, UserProfile } from "../types";

interface SettingsPageProps {
  user: UserProfile;
  settings: AppSettings;
  appVersion: string;
  updateStatus: UpdateStatus;
  onUpdateProfile: (patch: { fullName: string; grade: Grade; dailyGoalMinutes: number }) => void;
  onUpdateSettings: (next: AppSettings) => void;
  onCheckUpdates: () => void;
  onInstallUpdate: () => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = ({
  user,
  settings,
  appVersion,
  updateStatus,
  onUpdateProfile,
  onUpdateSettings,
  onCheckUpdates,
  onInstallUpdate
}) => {
  const [fullName, setFullName] = useState(user.fullName);
  const [grade, setGrade] = useState<Grade>(user.grade);
  const [dailyGoal, setDailyGoal] = useState(user.dailyGoalMinutes);
  const [aiProvider, setAiProvider] = useState(settings.aiVisionProvider);
  const [aiKey, setAiKey] = useState(settings.aiVisionApiKey);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({ fullName, grade, dailyGoalMinutes: dailyGoal });
    onUpdateSettings({
      ...settings,
      aiVisionProvider: aiProvider,
      aiVisionApiKey: aiKey
    });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-extrabold text-slate-900">Hồ sơ & Cài đặt phần mềm</h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Quản lý thông tin học sinh, tùy chọn AI chấm bài viết tay và trạng thái tự động cập nhật
        </p>
      </div>

      {/* Auto-Update Section */}
      <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <CloudDownload className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Cập nhật tự động ngầm (Silent Auto-Update)
              </h3>
              <p className="text-xs text-slate-500">
                Phiên bản hiện tại: <strong className="text-indigo-700">v{appVersion}</strong> • Nguồn cập nhật: GitHub Releases <strong>cuonghyundaihue-create/toan-thcs-pro</strong> • Tự động tải & cài đặt khi có bản phát hành mới mà không cần thao tác
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCheckUpdates}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold shadow-sm transition"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${updateStatus.status === "checking" ? "animate-spin" : ""}`} />
              Kiểm tra bản mới ngay
            </button>
            {updateStatus.status === "downloaded" && (
              <button
                type="button"
                onClick={onInstallUpdate}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
              >
                Cài đặt ngay
              </button>
            )}
          </div>
        </div>

        <div className="rounded-2xl bg-slate-50 border border-slate-200 px-4 py-3 text-xs text-slate-700 flex items-center justify-between">
          <span>
            <strong>Trạng thái:</strong> {updateStatus.message || `Đang dùng phiên bản mới nhất v${appVersion}. Tự động kiểm tra ngầm mỗi khi mở ứng dụng.`}
          </span>
          <span className="inline-flex items-center gap-1 text-emerald-700 font-bold">
            <CheckCircle2 className="w-4 h-4" /> Đã bật tự động
          </span>
        </div>

        <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4 space-y-1.5">
          <div className="text-xs font-extrabold text-indigo-900 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-indigo-600" /> Lịch sử phiên bản (Changelog)
          </div>
          <div className="text-xs text-slate-700 leading-relaxed">
            <strong>v1.0.6 (25/12/2026):</strong> <strong>Thêm 80 dạng bài tự ra số mới</strong>: mỗi chương thêm 4 dạng, ví dụ hai vòi nước cùng chảy, ca nô xuôi ngược dòng, đường cao trong tam giác vuông. <strong>Thêm 134 câu biên soạn sẵn</strong> cho 17 chương, đều đã giải lại để kiểm tra đáp án.
          </div>
          <div className="text-xs text-slate-600 leading-relaxed pt-1 border-t border-indigo-100/80">
            <strong>v1.0.5 (24/12/2026):</strong> <strong>Chỉ ra lỗi sai cho mọi câu trắc nghiệm và điền đáp số</strong> trong kho biên soạn sẵn: chọn sai phương án nào, app nói rõ nhầm ở đâu. Giải lại toàn bộ 120 câu trong kho để kiểm tra đáp án, và viết lại 3 câu có chữ dễ hiểu nhầm.
          </div>
          <div className="text-xs text-slate-600 leading-relaxed pt-1 border-t border-indigo-100/80">
            <strong>v1.0.4 (24/12/2026):</strong> <strong>Kiểm tra đầu vào</strong>: 10 câu về kiến thức lớp dưới để tìm chương còn hổng; Bài học hôm nay tự thêm câu bù cho tới khi em làm vững. <strong>Chấm tự luận và viết tay chặt hơn</strong>: nộp bài xong em đối chiếu từng ý với lời giải, đáp số ghi sai thì không được điểm ý đáp số. <strong>Đề kiểm tra mới mỗi lần làm</strong>: rải đều các chương, đủ 4 mức độ và tránh câu đã gặp.
          </div>
          <div className="text-xs text-slate-600 leading-relaxed pt-1 border-t border-indigo-100/80">
            <strong>v1.0.3 (24/12/2026):</strong> <strong>80 dạng bài sinh tự động</strong>: mỗi chương đủ 4 mức khác nhau, từ Nhận biết đến Vận dụng cao. <strong>Chỉ ra lỗi sai cụ thể</strong> ở bài sinh tự động, ví dụ quên đổi dấu khi chuyển vế hay nhầm chu vi với diện tích. <strong>Sao lưu dữ liệu học</strong> mỗi ngày và tự khôi phục khi tệp bị hỏng. Nhận đáp số gõ kèm đơn vị như "300 viên". Sửa cách hiện lũy thừa có số mũ từ 10 trở lên.
          </div>
          <div className="text-xs text-slate-600 leading-relaxed pt-1 border-t border-indigo-100/80">
            <strong>v1.0.2 (23/12/2026):</strong> Thêm <strong>Bài học hôm nay</strong>: 8 câu ngắn chọn riêng cho từng học sinh, gồm câu từng sai đã đến ngày ôn, câu của các chương đã học và câu của chương đang học. Câu sai được làm lại ngay cuối bài rồi nhắc lại sau 1, 3, 7, 14 và 30 ngày. Sửa số phút học hôm nay, XP tuần, XP tháng và chuỗi ngày cho đúng. Nhận đáp số viết kiểu 10.000. Không chấm khi chưa trả lời. Ghi rõ "Bạn ảo" trên bảng xếp hạng.
          </div>
          <div className="text-xs text-slate-600 leading-relaxed pt-1 border-t border-indigo-100/80">
            <strong>v1.0.1 (23/12/2026):</strong> Ra mắt <strong>La bàn tư duy — Gợi ý từng bước 3 tầng</strong> (công thức cốt lõi → bước biến đổi đầu → dàn ý giải chi tiết, giữ 90%/70%/40% XP minh bạch) và <strong>Sổ tay ôn tập câu sai thông minh</strong> (tự động gom câu sai, ưu tiên câu hay sai lặp lại, ôn lại tập trung để gỡ khỏi sổ tay và nhận thưởng +15 XP Khắc phục). Hiệu đính chuẩn xác tuyệt đối bài toán thực tế hệ phương trình Lớp 9.
          </div>
          <div className="text-xs text-slate-600 leading-relaxed pt-1 border-t border-indigo-100/80">
            <strong>v1.0.0 (22/12/2026):</strong> Ra mắt Toán THCS Pro cho Windows — Đầy đủ 20 chuyên đề Lớp 6–9 (GDPT 2018), 120+ câu hỏi biên soạn & Bộ sinh bài tập không trùng lặp, công thức KaTeX, bảng viết tay vở ô ly/kẻ ngang + tải ảnh bài giải, kiểm tra định kỳ 15p/45p/60p, đánh giá năng lực chi tiết & Bảng xếp hạng XP/Streak.
          </div>
        </div>
      </div>

      {/* Profile & AI Settings Form */}
      <form onSubmit={handleSave} className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-5">
        <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
          <User className="w-5 h-5 text-indigo-600" /> Thông tin tài khoản học sinh
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Họ và tên</label>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Tên đăng nhập</label>
            <input
              type="text"
              disabled
              value={user.username}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-mono text-slate-500"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Khối lớp hiện tại</label>
            <select
              value={grade}
              onChange={(e) => setGrade(Number(e.target.value) as Grade)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold bg-white"
            >
              <option value={6}>Toán Lớp 6</option>
              <option value={7}>Toán Lớp 7</option>
              <option value={8}>Toán Lớp 8</option>
              <option value={9}>Toán Lớp 9</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Mục tiêu học mỗi ngày (phút)</label>
            <input
              type="number"
              min={10}
              max={180}
              value={dailyGoal}
              onChange={(e) => setDailyGoal(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 space-y-3">
          <h4 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <Key className="w-4 h-4 text-emerald-600" /> Chấm bài viết tay bằng AI Vision (Tùy chọn, không bắt buộc)
          </h4>
          <p className="text-xs text-slate-500">
            Mặc định ứng dụng hoạt động 100% offline với thang điểm rubric chi tiết. Nếu muốn AI đọc ảnh chữ viết tay trực tiếp, bạn có thể nhập khóa API cá nhân bên dưới (chỉ lưu cục bộ trên máy).
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={aiProvider}
              onChange={(e) => setAiProvider(e.target.value as AppSettings["aiVisionProvider"])}
              className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold bg-white"
            >
              <option value="none">Không dùng (Chấm offline + Rubric chuẩn)</option>
              <option value="gemini">Google Gemini Vision API</option>
              <option value="openai">OpenAI Vision API</option>
            </select>
            <input
              type="password"
              value={aiKey}
              onChange={(e) => setAiKey(e.target.value)}
              placeholder="Nhập API Key (nếu bật AI Vision)"
              className="px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
            />
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <Shield className="w-4 h-4 text-emerald-600" /> Mật khẩu băm PBKDF2-SHA512 • Lưu an toàn offline
          </span>
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-sm transition"
          >
            <Save className="w-4 h-4" /> {savedNotice ? "Đã lưu cài đặt!" : "Lưu thay đổi"}
          </button>
        </div>
      </form>
    </div>
  );
};
