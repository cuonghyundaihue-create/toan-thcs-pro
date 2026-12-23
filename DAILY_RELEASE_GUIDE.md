# Quy trình Nghiên cứu & Phát hành bản mới hằng ngày — Toán THCS Pro

> **Quy trình hiện hành:** xem [docs/QUY-TRINH-2-GIO.md](docs/QUY-TRINH-2-GIO.md). GitHub Actions tự đóng gói và phát hành khi `main` có version mới. Phần dưới là cách làm thủ công trên môi trường cũ.

## 1. Kênh phát hành chính thức
- Repo GitHub: https://github.com/cuonghyundaihue-create/toan-thcs-pro
- Releases: https://github.com/cuonghyundaihue-create/toan-thcs-pro/releases
- Link tải bản mới nhất: https://github.com/cuonghyundaihue-create/toan-thcs-pro/releases/latest/download/Toan-THCS-Pro-Setup-1.0.0.exe (đổi số phiên bản theo bản mới)
- Phát hành bằng `gh release create` (không dùng Netlify).
- Cấu hình `publish` trong `package.json`:
  ```json
  { "provider": "github", "owner": "cuonghyundaihue-create", "repo": "toan-thcs-pro", "releaseType": "release" }
  ```

## 2. Cấu trúc dự án bền vững
- Mã nguồn: `/workspace/toan-cap-2-windows`
- Bản cài đặt Windows: `/workspace/toan-cap-2-windows/releases/vX.Y.Z/`
- Ảnh kiểm định giao diện: `/workspace/toan-cap-2-windows/screenshots/`

## 3. Cơ chế Tự động cập nhật ngầm (Silent Auto-Update)
- Trong `electron/main.ts`: `autoUpdater.autoDownload = true` và `autoUpdater.autoInstallOnAppQuit = true`.
- `electron-updater` đọc GitHub Releases của `cuonghyundaihue-create/toan-thcs-pro` qua `latest.yml`.
- Khi phát hành bản mới, đính kèm đủ 3 tệp: `Toan-THCS-Pro-Setup-X.Y.Z.exe`, `.blockmap`, `latest.yml`. Máy Windows đang cài bản cũ sẽ tự phát hiện, tự tải ngầm và tự cập nhật khi khởi động lại.

## 4. Quy trình chất lượng mỗi ngày
Áp dụng song song:
- `/workspace/quy-trinh-san-xuat-san-pham-150-diem.md` (quy trình chất lượng 150 điểm).
- `/home/box/bin/tho-free` (FreeLLMAPI) cho nghiên cứu nội dung, hỗ trợ sinh bài tập/tính năng và kiểm duyệt chéo.

## 5. Các bước phát hành hằng ngày
1. Dùng `tho-free` nghiên cứu & bổ sung tính năng / bài tập mới; đối chiếu checklist 150 điểm.
2. Tăng `version` trong `package.json` (ví dụ `1.0.0` → `1.0.1`) và cập nhật Changelog trong `src/pages/SettingsPage.tsx`.
3. Kiểm định cứng:
   ```bash
   cd /workspace/toan-cap-2-windows
   npm run typecheck && npm test && npm run build
   node scripts/capture-screenshots.mjs
   WINEDEBUG=-all npx electron-builder --win nsis --x64 --publish never
   ```
4. Kiểm tra `releases/vX.Y.Z/win-unpacked/resources/app-update.yml` có `provider: github`, `owner: cuonghyundaihue-create`, `repo: toan-thcs-pro`.
5. Commit mã nguồn và push lên nhánh `main`.
6. Phát hành lên GitHub Releases:
   ```bash
   gh release create vX.Y.Z \
     releases/vX.Y.Z/Toan-THCS-Pro-Setup-X.Y.Z.exe \
     releases/vX.Y.Z/Toan-THCS-Pro-Setup-X.Y.Z.exe.blockmap \
     releases/vX.Y.Z/latest.yml \
     --repo cuonghyundaihue-create/toan-thcs-pro \
     --title "Toán THCS Pro vX.Y.Z" \
     --notes-file RELEASE_NOTES.md
   ```
7. Xác minh bằng `gh release view vX.Y.Z` và `curl -I` link tải trực tiếp file `.exe`.
