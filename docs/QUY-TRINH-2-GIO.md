# Quy trình ra bản mới mỗi 2 giờ

Bản phát hành tự cài vào máy học sinh, nên **không đạt kiểm tra thì không phát hành**.

Giữ mỗi lượt thật gọn: một cải tiến nhỏ, lấy từ danh sách có sẵn, không nghiên cứu lại từ đầu, báo kết quả một dòng.

## Mỗi lượt
1. **Kiểm tra chồng lượt.** Nếu còn pull request phát hành đang mở, hoặc lượt "Kiểm tra và phát hành" trên `main` chưa xong hay bị lỗi, xử lý việc đó trước; không mở bản mới.
2. **Chọn một cải tiến** ở đầu `docs/Y-TUONG.md`, đủ nhỏ để làm và kiểm tra trọn vẹn trong một lượt. Ý lớn thì chia nhỏ. Chỉ khi hết ý mới tìm thêm từ các app học được đánh giá cao: học cách làm, không chép nội dung, đề bài hay hình ảnh.
3. **Làm và viết test.** Mỗi câu hỏi mới phải được giải lại độc lập (bằng mã hoặc cách giải khác) và khớp đáp án. Dữ liệu học cũ phải đọc được; thêm trường mới thì có giá trị mặc định.
4. **Tăng phiên bản:** `version` và `build.directories.output` trong `package.json`, version trong `package-lock.json`, các chỗ hiện số phiên bản trong `src/`, nhật ký trong `src/pages/SettingsPage.tsx`, và `docs/releases/vX.Y.Z.md` (vài dòng cho người dùng).
5. **Kiểm tra trên máy làm việc:** `npm run typecheck`, `npm test`, `npm run build`, rồi `node scripts/capture-screenshots.mjs` và xem ảnh các màn hình đã đổi.
6. **Mở pull request vào `main`.** GitHub đóng gói trên Windows, cài đè lên bản đang phát hành và mở thử.
7. **Gộp khi mọi kiểm tra đều xanh.** Việc gộp khiến GitHub tự phát hành. Xác nhận Release có đủ 3 tệp.
8. **Cập nhật `docs/Y-TUONG.md`** (bỏ ý đã làm, thêm ý mới) và thêm một dòng vào nhật ký trong `docs/THANG-DIEM-150.md`: dung lượng đo bằng `node scripts/do-moc.mjs`, điểm thật kèm bằng chứng. Làm việc này ngay trong pull request của bản đó.

## Không được đổi
- `appId`, `name`, `productName` và `publish` trong `package.json`: đổi là máy đang dùng mất cập nhật hoặc mất dữ liệu.
- Mã bài, mã câu đã phát hành: không đổi, không dùng lại cho nội dung khác.
- Đổi cấu trúc dữ liệu lưu thì tăng số phiên bản dữ liệu và vẫn đọc được bản cũ; gặp trường lạ thì giữ nguyên.
- Không bỏ qua, tắt hay nới test để cho qua.

## Chuẩn bị gộp Toán, Lý, Hóa
Ba phần mềm sau này sẽ nhập làm một. Phần mới nên tách nội dung môn Toán khỏi phần dùng chung (tài khoản, tiến độ, ôn tập, giao diện), và không cài cứng chữ "Toán" vào phần dùng chung. Không sắp xếp lại toàn bộ mã chỉ vì việc này.
