# Toán THCS Pro — Hướng dẫn bàn giao cho Claude Code

## Tổng quan dự án
- **Tên sản phẩm:** Toán THCS Pro (phần mềm Windows học Toán cấp 2, Lớp 6–9 theo chương trình GDPT 2018 Việt Nam).
- **Phiên bản hiện tại:** `v1.0.13` (nội dung đã sẵn sàng; xem GitHub Releases để biết bản đã phát hành).
- **Repo GitHub:** `https://github.com/cuonghyundaihue-create/toan-thcs-pro`
- **Ngôn ngữ giao diện:** Tiếng Việt 100%.
- **Tài khoản dùng thử tích hợp sẵn:** `hocsinh` / `123456`.

## Kiến trúc công nghệ
- **Desktop:** Electron 33 (`electron/main.ts`, `electron/preload.ts`), đóng gói bộ cài Windows 1 chạm NSIS x64 bằng `electron-builder`.
- **Frontend:** React 18 + Vite 6 + TypeScript + Tailwind CSS + KaTeX (công thức toán) + Lucide Icons.
- **Tự động cập nhật ngầm (Silent Auto-Update):** `electron-updater` với `autoDownload = true`, `autoInstallOnAppQuit = true`, cấu hình `publish` trỏ thẳng về GitHub Releases `cuonghyundaihue-create/toan-thcs-pro` (`latest.yml` + `.blockmap`).
- **Lưu trữ & Bảo mật:** Offline-first trong thư mục `userData` của Electron; mật khẩu băm `PBKDF2-SHA512`.

## Cấu trúc thư mục chính
- `electron/` — Main process, Preload, xác thực, lưu trữ cục bộ, `electron-updater`.
- `src/data/curriculum.ts` — Giáo trình 20 chương Lớp 6–9 (GDPT 2018).
- `src/data/questionBank.ts` — 120 câu hỏi gốc (4 mức độ: Nhận biết, Thông hiểu, Vận dụng, Vận dụng cao) và phần nạp kho bổ sung `src/data/bank/<mã chương>.json` (mã câu `q-g6c1-t001`, kiểm tra ở `tests/bankFiles.test.ts`, `tests/bankChecks.json`).
- `src/data/questionMistakes.ts` — Lỗi hay mắc cho từng câu trắc nghiệm và điền đáp số trong kho. Mọi câu trong kho có lời giải độc lập ở `tests/bank.test.ts`.
- `src/data/mathTemplates.ts`, `mathTemplates2.ts` — 160 dạng bài sinh tự động (20 chương × 4 mức × 2 dạng; công cụ chung ở `templateKit.ts`), kèm lỗi hay mắc và lý do. Mỗi dạng có lời giải độc lập trong `tests/templates.test.ts`, `tests/templates2.test.ts`.
- `src/engine/generator.ts` — Ghép dạng bài thành câu hỏi (trắc nghiệm, điền đáp số, tự luận, viết tay).
- `electron/dataStore.ts` — Lưu dữ liệu học an toàn: bản ngay trước, bản sao theo ngày, tự khôi phục khi tệp hỏng.
- `src/engine/grader.ts` — Chấm điểm trắc nghiệm, điền đáp án (tương đương phân số/thập phân), tự luận & viết tay (máy xét đáp số, học sinh tự đối chiếu các ý còn lại bằng `RubricSelfCheck`).
- `src/engine/daily.ts` — Bộ máy "Bài học hôm nay" (ôn câu sai đến hạn, xen kẽ chương, chọn mức vừa sức). Không chứa kiến thức riêng môn Toán; nội dung đi qua `ContentSource`, bản cho Toán ở `src/data/mathContent.ts`.
- `src/engine/exam.ts` — Ra đề kiểm tra: đúng tỉ lệ mức độ, rải chương, tránh câu đã gặp.
- `src/engine/placement.ts` — Kiểm tra đầu vào thích ứng, tìm chương nền cần bù.
- `src/engine/analytics.ts` — Phân tích năng lực học sinh ("có tổng là có chi tiết") & Sổ tay ôn tập câu sai.
- `src/components/` — `MathText` (KaTeX), `GeometryDiagram` (SVG), `HandwritingCanvas` (vở ô ly/kẻ ngang + tải ảnh), `EssayEditor` (thanh ký hiệu toán), `UpdateBanner`.
- `src/pages/` — 8 màn hình chính: Đăng nhập, Tổng quan, Lộ trình, Kho bài tập (kèm Gợi ý 3 tầng), Sổ tay câu sai, Kiểm tra định kỳ (15p/45p/60p), Đánh giá năng lực, Bảng xếp hạng, Cài đặt (tài khoản, đổi mật khẩu, cập nhật).
- `src/pages/MathLabPage.tsx`, `src/engine/mathLab.ts` — Phòng thí nghiệm hình học và đồ thị tương tác (v1.0.8).
- `src/pages/ParentReportPage.tsx`, `src/engine/parentReport.ts` — Báo cáo phụ huynh tuần/tháng, in và xuất PDF (v1.0.8).
- `src/pages/ExamLibraryPage.tsx`, `src/engine/paperExam.ts`, `src/engine/visionGrading.ts`, `electron/vision.ts` — Kho đề thi chọn lọc, làm bài ra giấy và chấm ảnh bằng AI hoặc ngoại tuyến (v1.0.9).
- `tests/` — Unit tests (`vitest`).
- `spec.md` — Đặc tả đầy đủ tính năng & kiến trúc.
- `docs/Y-TUONG.md` — Danh sách ý tưởng xếp ưu tiên cho các bản sau, kèm nguồn tham khảo.
- `DAILY_RELEASE_GUIDE.md` — Quy trình phát hành phiên bản mới.

## Lệnh làm việc chuẩn
```bash
npm install          # Cài thư viện
npm run dev          # Chạy giao diện dev (Vite)
npm run typecheck    # Kiểm tra TypeScript (bắt buộc 0 lỗi)
npm test             # Chạy Vitest (bắt buộc pass 100%, sai số = 0)
npm run build        # Build Vite + Electron main/preload
npm run build:win    # Đóng gói file cài đặt Windows NSIS (.exe + .blockmap + latest.yml)
```

## Hai "thợ" (skill) của dự án
- **Ponytail** (`.claude/skills/ponytail*`): gọi skill `ponytail` trước khi viết hoặc sửa mã, để làm gọn nhất mà vẫn đủ. Không được cắt bớt test, kiểm định hay quy tắc phát hành bên dưới. Chép nguyên từ `DietrichGebert/ponytail` bản 5.4.0 (MIT), không kèm hook.
- **Lemo Opuscar** (`.claude/skills/lemo-opuscar`): làm phim hoạt hình giải Toán khi người dùng yêu cầu.

## Quy tắc bắt buộc khi phát hành bản mới
1. **Giữ nguyên `appId` (`vn.toanthcs.pro`)** và cấu hình `publish` (`cuonghyundaihue-create/toan-thcs-pro`) trong `package.json` để các máy Windows đang cài bản cũ tự động cập nhật được.
2. **Tăng `version`** trong `package.json` (ví dụ `1.0.1` → `1.0.2`), cập nhật `build.directories.output` (`releases/v1.0.2`) và cập nhật Changelog trong `src/pages/SettingsPage.tsx`.
3. **Kiểm định trước khi phát hành:** `npm run typecheck && npm test && npm run build` phải đạt 0 lỗi; kiểm tra giao diện không vỡ layout; đối chiếu mọi số liệu tổng = chi tiết 100%.
4. **Phát hành GitHub Release:** Đẩy commit lên `main` rồi tạo Release tag `vX.Y.Z` đính kèm đủ 3 tệp:
   - `Toan-THCS-Pro-Setup-X.Y.Z.exe`
   - `Toan-THCS-Pro-Setup-X.Y.Z.exe.blockmap`
   - `latest.yml`
   (Ví dụ: `gh release create v1.0.2 releases/v1.0.2/Toan-THCS-Pro-Setup-1.0.2.exe releases/v1.0.2/Toan-THCS-Pro-Setup-1.0.2.exe.blockmap releases/v1.0.2/latest.yml --title "Toán THCS Pro v1.0.2"`).
