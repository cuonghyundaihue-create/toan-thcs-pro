import React, { useState } from "react";
import { CheckCircle2, CloudDownload, KeyRound, RefreshCw, Save, Shield, Sparkles, User } from "lucide-react";
import { Grade, UpdateStatus, UserProfile } from "../types";
import { VisionSettings } from "../components/VisionSettings";

interface SettingsPageProps {
  user: UserProfile;
  appVersion: string;
  updateStatus: UpdateStatus;
  onUpdateProfile: (patch: { fullName: string; grade: Grade; dailyGoalMinutes: number }) => void;
  /** Trả về lời báo lỗi, hoặc null khi đổi xong. */
  onChangePassword: (input: { current: string; next: string; confirm: string }) => Promise<string | null>;
  onCheckUpdates: () => void;
  onInstallUpdate: () => void;
}

type Section = "account" | "password" | "ai" | "update";
const EMPTY_PW = { current: "", next: "", confirm: "" };

const SECTIONS: { id: Section; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "account", label: "Tài khoản", icon: User },
  { id: "password", label: "Đổi mật khẩu", icon: KeyRound },
  { id: "ai", label: "AI chấm ảnh", icon: Sparkles },
  { id: "update", label: "Cập nhật", icon: CloudDownload }
];

const PW_FIELDS: { key: keyof typeof EMPTY_PW; label: string; auto: string }[] = [
  { key: "current", label: "Mật khẩu đang dùng", auto: "current-password" },
  { key: "next", label: "Mật khẩu mới (ít nhất 4 ký tự)", auto: "new-password" },
  { key: "confirm", label: "Nhập lại mật khẩu mới", auto: "new-password" }
];

export const SettingsPage: React.FC<SettingsPageProps> = ({
  user,
  appVersion,
  updateStatus,
  onUpdateProfile,
  onChangePassword,
  onCheckUpdates,
  onInstallUpdate
}) => {
  const [fullName, setFullName] = useState(user.fullName);
  const [grade, setGrade] = useState<Grade>(user.grade);
  const [dailyGoal, setDailyGoal] = useState(user.dailyGoalMinutes);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({ fullName, grade, dailyGoalMinutes: dailyGoal });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2500);
  };

  const [section, setSection] = useState<Section>("account");
  const [pw, setPw] = useState(EMPTY_PW);
  const [pwResult, setPwResult] = useState<{ ok: boolean; text: string } | null>(null);
  const [pwBusy, setPwBusy] = useState(false);

  const handlePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (pwBusy) return;
    setPwBusy(true);
    const error = await onChangePassword(pw);
    setPwBusy(false);
    setPwResult(error ? { ok: false, text: error } : { ok: true, text: "Đã đổi mật khẩu. Lần đăng nhập sau dùng mật khẩu mới." });
    if (!error) setPw(EMPTY_PW);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-extrabold text-slate-900">Cài đặt</h2>
          <p className="text-sm text-slate-500 mt-0.5">Thông tin học sinh, mật khẩu và cập nhật phần mềm</p>
        </div>
        <span className="px-4 py-2 rounded-xl bg-indigo-50 text-indigo-700 text-sm font-bold">Phiên bản v{appVersion}</span>
      </div>

      <div className="flex flex-wrap gap-2">
        {SECTIONS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            aria-pressed={section === id}
            onClick={() => {
              setSection(id);
              setPw(EMPTY_PW);
              setPwResult(null);
            }}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold border transition ${
              section === id
                ? "bg-indigo-600 border-indigo-600 text-white"
                : "bg-white border-slate-300 text-slate-700 hover:bg-slate-50"
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {/* Cập nhật */}
      {section === "update" && (
      <div className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <CloudDownload className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900">
                Cập nhật tự động
              </h3>
              <p className="text-xs text-slate-500">
                Phiên bản hiện tại: <strong className="text-indigo-700">v{appVersion}</strong> • App tự tải bản mới và cài khi đóng app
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
            <Sparkles className="w-4 h-4 text-indigo-600" /> Có gì mới ở từng bản
          </div>
          <div className="text-xs text-slate-700 leading-relaxed">
            <strong>v1.0.14 (30/12/2026):</strong> Thêm <strong>300 câu biên soạn sẵn</strong>, mỗi chương 15 câu, đủ 4 mức; ba chương trước chưa có câu bổ sung (Thống kê lớp 6, Hệ thức lượng và Đường tròn lớp 9) nay đã có. <strong>155 câu có hình vẽ theo đúng số liệu của câu</strong>: hình học vẽ theo đúng độ dài và số đo góc, đồ thị, biểu đồ cột, trục số; hình không ghi đáp số. Mỗi câu có lời giải, gợi ý không lộ đáp số và chỉ ra vì sao sai. Giữ nguyên dữ liệu học cũ.</div>
          <div className="text-xs text-slate-600 leading-relaxed pt-1 border-t border-indigo-100/80">
            <strong>v1.0.13 (30/12/2026):</strong> Khi chọn sai một câu trong <strong>134 câu kho bổ sung</strong>, app chỉ ra <strong>vì sao sai</strong> ngay ở phương án đã chọn (270 lý do cho 90 câu trắc nghiệm) và nhận ra lỗi hay gặp ở 44 câu điền đáp số. <strong>120 câu gốc</strong> có gợi ý Tầng 1 riêng cho từng câu, không lộ đáp số. Giữ nguyên dữ liệu học cũ.</div>
          <div className="text-xs text-slate-600 leading-relaxed pt-1 border-t border-indigo-100/80">
            <strong>v1.0.12 (29/12/2026):</strong> Thêm <strong>Thẻ ghi nhớ</strong> vào mục Lộ trình và Tổng quan: 27 thẻ lớp 7, trong đó 22 thẻ ôn Cuối kỳ 1, cùng 36 thẻ công thức lớp 6, 8, 9. Học sinh tự trả lời trước khi xem đáp án; thẻ chưa nhớ được ưu tiên ôn lại. Tiến độ lưu riêng cho từng học sinh và giữ nguyên dữ liệu cũ.</div>
          <div className="text-xs text-slate-600 leading-relaxed pt-1 border-t border-indigo-100/80">
            <strong>v1.0.11 (28/12/2026):</strong> Bổ sung <strong>11 ví dụ mẫu có lời giải từng bước</strong> cho cả 5 chương Toán lớp 7, trong đó <strong>9 ví dụ</strong> thuộc các chương của đề Cuối kỳ 1. Lớp 7 hiện có 21 ví dụ mẫu; tiến độ học cũ được giữ nguyên.</div>
          <div className="text-xs text-slate-600 leading-relaxed pt-1 border-t border-indigo-100/80">
            <strong>v1.0.10 (27/12/2026):</strong> Bổ sung <strong>26 đề Toán lớp 7</strong>, trong đó có <strong>14 đề Cuối kỳ 1</strong>. Lớp 7 hiện có 34 đề, riêng Cuối kỳ 1 có 15 đề; toàn bộ kho có 59 đề. Thêm nút lọc nhanh đề Cuối kỳ 1 lớp 7.</div>
          <div className="text-xs text-slate-600 leading-relaxed pt-1 border-t border-indigo-100/80"><strong>v1.0.9 (27/12/2026):</strong> <strong>Kho đề thi chọn lọc</strong> gồm 33 đề lớp 6–9, có lời giải và barem từng ý. <strong>Làm bài ra giấy</strong>, chụp hoặc tải ảnh lên để chấm bằng AI hay chấm ngoại tuyến; kết quả được lưu vào lịch sử, Sổ tay câu sai và Báo cáo phụ huynh.</div>
          <div className="text-xs text-slate-600 leading-relaxed pt-1 border-t border-indigo-100/80"><strong>v1.0.8 (27/12/2026):</strong> <strong>Phòng thí nghiệm Toán</strong> với 6 mô hình hình học và đồ thị tương tác cho lớp 6–9, kèm thử thách khám phá. <strong>Báo cáo cho phụ huynh</strong> theo tuần và tháng, xem được chi tiết từng bài, in hoặc lưu thành PDF.
          </div>
          <div className="text-xs text-slate-600 leading-relaxed pt-1 border-t border-indigo-100/80">
            <strong>v1.0.7 (25/12/2026):</strong> Mục <strong>Cài đặt</strong> mới gồm Tài khoản, <strong>Đổi mật khẩu</strong> và Cập nhật, có ghi số phiên bản đang dùng. Bỏ ô nhập khóa AI vì chưa có chức năng phía sau.
          </div>
          <div className="text-xs text-slate-600 leading-relaxed pt-1 border-t border-indigo-100/80">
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
      )}

      {/* Đổi mật khẩu */}
      {section === "password" && (
      <form onSubmit={handlePassword} className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
        <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
          <KeyRound className="w-5 h-5 text-indigo-600" /> Đổi mật khẩu của {user.username}
        </h3>
        <div className="space-y-3 max-w-sm">
          {PW_FIELDS.map(({ key, label, auto }) => (
            <label key={key} className="block text-xs font-bold text-slate-600">
              {label}
              <input
                type="password"
                required
                autoComplete={auto}
                value={pw[key]}
                onChange={(e) => {
                  setPw({ ...pw, [key]: e.target.value });
                  setPwResult(null);
                }}
                className="mt-1 w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold"
              />
            </label>
          ))}
        </div>
        {pwResult && (
          <p role="status" className={`text-sm font-bold ${pwResult.ok ? "text-emerald-700" : "text-rose-700"}`}>
            {pwResult.text}
          </p>
        )}
        <button
          type="submit"
          disabled={pwBusy}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-bold shadow-sm transition"
        >
          <Save className="w-4 h-4" /> Đổi mật khẩu
        </button>
      </form>
      )}

      {section === "ai" && (
        <section className="rounded-3xl bg-white border border-slate-200 p-6 shadow-sm space-y-4">
          <h3 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-indigo-600" /> AI chấm ảnh bài làm trên giấy
          </h3>
          <div className="max-w-xl"><VisionSettings /></div>
        </section>
      )}

      {/* Tài khoản */}
      {section === "account" && (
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
      )}
    </div>
  );
};
