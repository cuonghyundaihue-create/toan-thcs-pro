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
Chỉ báo khi **cả hai** đạt: kho có từ 5.000 câu đã kiểm tra đúng (`node scripts/do-moc.mjs`; người dùng đồng ý ngày 25/12/2026, thay cho mốc 100 MB) và điểm **trên 145/150**. Với thang này, trên 145 nghĩa là đạt trọn cả 10 mục. Trước đó chỉ báo khi bị chặn và cần người dùng.

Cách đếm: mỗi câu biên soạn sẵn tính 1; mỗi dạng bài sinh tự động tính tối đa 10 câu. Câu phải có ích, đã giải lại và khớp đáp án, không trùng ý. Bộ cài càng lớn thì mỗi lần cập nhật càng tải nhiều, nên xem lại cách đóng gói trước khi bộ cài vượt 120 MB.

## Nhật ký
Mỗi lượt thêm một dòng.

| Bản | Dữ liệu (tới 1.0.5 tính MB, từ 1.0.6 tính câu) | Điểm | Từng mục 1–10 và bằng chứng |
|---|---|---|---|
| 1.0.2 | 0,10 | 65 | 1: 5 (mới có test một phần, kho câu chưa giải lại độc lập toàn bộ) · 2: 10 (đủ 20 chương, chưa đủ bài học) · 3: 5 (16/20 chương chỉ có một dạng bài sinh) · 4: 5 (tự luận chấm theo từ khóa) · 5: 5 (chưa chỉ ra lỗi sai cụ thể) · 6: 10 (chưa có kiểm tra đầu vào) · 7: 0 (tệp hỏng bị ghi đè, chưa sao lưu) · 8: 10 (có test ngày, tuần, tháng) · 9: 5 (hình chưa khớp số liệu đề) · 10: 10 (thử nâng cấp tự động từ bản này) |
| 1.0.3 | 0,18 | 105 | 1: 10 (80 dạng bài sinh được giải lại độc lập trong test; kho câu biên soạn sẵn thì chưa) · 2: 10 (mỗi chương mới có 2 ví dụ mẫu) · 3: 15 (test: mỗi chương 4 mức là 4 dạng khác nhau) · 4: 5 (tự luận chấm theo từ khóa) · 5: 10 (bài sinh chỉ ra lỗi cụ thể, câu biên soạn sẵn thì chưa) · 6: 10 (chưa có kiểm tra đầu vào) · 7: 15 (test sao lưu, khôi phục, đọc dữ liệu bản cũ) · 8: 10 · 9: 5 (hình chưa vẽ theo số liệu đề) · 10: 15 (GitHub tự cài, nâng cấp và mở thử trên Windows ở mỗi bản) |
| 1.0.4 | 0,18 | 115 | Đổi so với 1.0.3: mục 4 từ 5 lên 10 (test: đáp số sai không được điểm ý đáp số, từ chung chung và chỉ nộp ảnh không có điểm; còn thiếu: đáp số dạng biểu thức và các bước giải vẫn nhờ học sinh tự đối chiếu) · mục 6 từ 10 lên 15 (test: kiểm tra đầu vào thích ứng, câu bù trong bài học hằng ngày, ôn ngắt quãng, xen kẽ). Các mục khác giữ nguyên |
| 1.0.5 | 0,19 | 120 | Đổi so với 1.0.4: mục 1 từ 10 lên 15 (test: 116/120 câu trong kho được máy giải lại, 80 dạng bài sinh cũng vậy; 4 bài chứng minh và toàn bộ các bước giải do Claude đọc lại; 0 sai) · mục 5 giữ 10 (trắc nghiệm và điền đáp số đã chỉ ra lỗi cụ thể, tự luận thì chưa; gợi ý bước còn chung chung). Các mục khác giữ nguyên |
| 1.0.6 | 1.854 câu | 120 | 254 câu biên soạn sẵn + 160 dạng bài sinh × 10. Không đổi điểm so với 1.0.5: mục 1 vẫn 15 (dạng mới có lời giải độc lập, 134 câu mới được tính lại hoặc đọc duyệt) · mục 5 vẫn 10 (134 câu mới chưa có lý do sai riêng cho từng phương án). Các mục khác giữ nguyên |
| 1.0.7 | 1.854 câu | 120 | Mục Cài đặt có đổi mật khẩu, cập nhật, số phiên bản. Không đổi điểm so với 1.0.6 |
| 1.0.8 | 1.854 câu | 120 (thang tạm này) | Thêm phòng thí nghiệm tương tác và báo cáo phụ huynh. Giữ điểm thang tạm vì chưa đánh giá lại toàn bộ 10 mục. Theo thang 150 điểm gốc của anh Cường, AI độc lập qua tho-free (gpt-oss-120b) chấm **149/150**: 16 test mới, ảnh ở 3 kích thước, xuất PDF trong Electron; trừ 1 điểm vì lúc chấm chưa thử trên Windows thật. |
| 1.0.9 | 1.854 câu + 33 đề | 120 (thang tạm này) | Thêm kho đề thi chọn lọc và chấm bài trên giấy. Theo thang 150 điểm gốc, AI độc lập qua tho-free (gpt-oss-120b) chấm **148/150**: 252 test, kiểm tra toàn luồng bằng Playwright và Electron; trừ 2 điểm vì chưa thử OpenAI bằng khóa thật. |
| 1.0.10 | 1.854 câu + 59 đề | 120 (thang tạm này) | Thêm 26 đề lớp 7, ưu tiên Cuối kỳ 1. Theo thang 150 điểm gốc, AI độc lập qua tho-free (gpt-oss-120b) chấm **150/150**: 258 test, ảnh ở 3 kích thước, kiểm tra ngoại tuyến. |
| 1.0.11 | 1.854 câu + 59 đề | 120 (thang tạm này) | Thêm 11 ví dụ mẫu cho 5 chương lớp 7 (từ 10 lên 21 ví dụ), trong đó 9 ví dụ thuộc các chương của đề Cuối kỳ 1. 267/267 test đạt, gồm 9 test mới trong tests/v111.test.ts; ảnh ở 1440, 1024 và 390 px trong screenshots/v1.0.11. Giữ điểm thang tạm vì lớp 6, 8, 9 chưa bổ sung. Không có điểm AI độc lập theo thang gốc: tho-free lỗi khi chấm lượt này. |
| 1.0.12 | 1.854 câu + 59 đề | 120 (thang tạm này) | Thêm 63 thẻ ghi nhớ: 27 thẻ lớp 7 (22 thẻ Cuối kỳ 1) và 36 thẻ công thức lớp 6, 8, 9. 277/277 test đạt, gồm 10 test mới trong tests/v112.test.ts; ảnh ở 1440, 1024 và 390 px trong screenshots/v1.0.12. Kiểm duyệt nội dung qua tho-free không phát hiện lỗi. Giữ điểm thang tạm vì chưa đánh giá lại toàn bộ 10 mục. |
| 1.0.13 | 1.854 câu + 59 đề | 120 (thang tạm này) | Lý do sai cho từng phương án của 90 câu trắc nghiệm kho bổ sung (270 lý do) và lỗi hay mắc cho 44 câu điền đáp số; gợi ý Tầng 1 riêng cho 120 câu gốc, Tầng 1 không còn hiện công thức chương chứa sẵn đáp số. Test mới trong tests/v113.test.ts. Thang tạm giữ 120: mục 5 còn thiếu chỉ lỗi trong bài tự luận. Bảng 3×50 riêng của bản này khóa trước khi làm; chấm độc lập lượt 1: 137/150, lượt 2: 141/150, lượt 3: **146/150** trên commit c6b5324 (còn trừ: khoảng 36 lý do chỉ "thử lại", thuật ngữ "định lý"/"Vi-ét" chưa theo SGK 2018, chưa có ảnh giao diện). GitHub Actions run 52672274335 trên c6b5324: typecheck đạt, 286/286 test, đóng gói và cài đè từ 1.0.12 lên 1.0.13 trên Windows của GitHub mở được cửa sổ. Chưa thử trên máy Windows thật của người dùng. |
| 1.0.14 | 2.154 câu + 59 đề | 125 (thang tạm này) | 554 câu biên soạn sẵn (thêm 300: 15 câu mỗi chương, đủ 4 mức) + 160 dạng bài sinh × 10. Mục 9 từ 5 lên 10: 155 câu mới có hình vẽ theo số liệu, test đo lại độ dài, góc, nhãn số và kiểm hình không ghi đáp số; câu cũ và dạng bài sinh vẫn dùng hình minh họa chung. Test mới trong tests/v114.test.ts. Bộ cài chỉ tăng khoảng 60 KB (nội dung là chữ và số liệu hình, nén tốt). Chấm độc lập theo bảng 3×50 riêng: lượt 1 134/150 (3 đồ thị đọc ra đáp số, 3 lý do sai chưa đúng đường nhầm, chữ đè trên hình); lượt 2 139/150 (nhãn độ dài cả cạnh dễ đọc nhầm, 2 đồ thị lưới đọc ra đáp số); lượt 3 **145/150** trên commit 06658a6, không chặn cứng (còn trừ: chữ đè ở g7c5-t115, g9c5-t109 và vài chữ chạm nhỏ, chưa có ảnh giao diện thật). GitHub Actions run 52726488188 trên 06658a6: typecheck đạt, 299/299 test, đóng gói và cài đè từ 1.0.13 lên 1.0.14 trên Windows của GitHub mở được cửa sổ. Chưa thử trên máy Windows thật của người dùng. |
