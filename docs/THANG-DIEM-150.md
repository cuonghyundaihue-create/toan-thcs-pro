# Thang điểm chất lượng 150 (thang tạm)

Đây là **thang tạm do Claude lập**, vì chưa có tệp thang 150 điểm gốc mà `DAILY_RELEASE_GUIDE.md` nhắc tới. Có bản gốc thì thay bằng bản gốc.

**Cách chấm:** mỗi mục chấm 0, 5, 10 hoặc 15 (15 = đạt trọn, 10 = còn thiếu nhỏ, 5 = mới có một phần, 0 = chưa có). Phải ghi bằng chứng (test, ảnh, lượt chạy). Không có bằng chứng thì 0 điểm. Không nâng điểm nếu không có thay đổi thật.

| # | Mục (15 điểm mỗi mục) | Đạt trọn khi |
|---|---|---|
| 1 | Đáp án và lời giải đúng | Mọi câu trong kho và bộ sinh được giải lại độc lập, 0 sai |
| 2 | Phủ chương trình GDPT 2018 | Cả 20 chương lớp 6–9 có đủ bài học và bài tập |
| 3 | Độ khó | Mỗi chương có 4 mức khác nhau thật |
| 4 | Chấm bài | Chấm đúng mọi dạng trả lời hợp lệ; tự luận không cho điểm khống |
| 5 | Phản hồi và gợi ý | Chỉ ra lỗi sai cụ thể, gợi ý từng bước cho mọi câu |
| 6 | Học thích ứng và ôn tập | Có kiểm tra đầu vào, ôn ngắt quãng, xen kẽ |
| 7 | An toàn dữ liệu | Có sao lưu, tự khôi phục khi tệp hỏng, đọc được dữ liệu mọi bản cũ |
| 8 | Số liệu và báo cáo | Tổng luôn bằng chi tiết, có test |
| 9 | Giao diện và dễ dùng | Không vỡ layout ở kích thước nhỏ nhất, hình vẽ khớp đề, chữ rõ |
| 10 | Đóng gói và cập nhật | Cài, nâng cấp và mở được trên Windows ở mọi bản |

## Mốc báo người dùng
Chỉ báo khi **cả hai** đạt: dữ liệu học tập ≥ 100 MB (`node scripts/do-moc.mjs`) và điểm **trên 145/150**. Với thang này, trên 145 nghĩa là đạt trọn cả 10 mục. Trước đó chỉ báo khi bị chặn và cần người dùng.

Dung lượng phải đến từ nội dung có ích, đã kiểm tra đúng; không độn, không lặp, không phình tệp. Bộ cài càng lớn thì mỗi lần cập nhật càng tải nhiều, nên nội dung lớn cần để thành gói riêng, chỉ tải phần thay đổi. Thiết kế việc này trước khi bộ cài vượt 120 MB.

## Nhật ký
Mỗi lượt thêm một dòng.

| Bản | Dữ liệu (MB) | Điểm | Từng mục 1–10 và bằng chứng |
|---|---|---|---|
