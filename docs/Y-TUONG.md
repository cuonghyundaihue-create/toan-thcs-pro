# Ý tưởng cho các bản sau

Mỗi bản lấy một hoặc hai mục từ trên xuống, làm trọn vẹn rồi chuyển xuống "Đã làm".
Chỉ học cách làm của app khác; không chép đề bài, lời giải hay hình ảnh của họ.

## Ưu tiên

1. **Bài học đầy đủ hơn.** Lớp 7 đã bổ sung ví dụ ở v1.0.11; các chương lớp 6, 8, 9 mới có 2 ví dụ mẫu; cần phủ hết các ý trong phần giới thiệu chương.
3. **Bản đồ kiến thức nền.** Nối mỗi chương với chương cần biết trước; sai nhiều thì gợi ý ôn đúng chỗ hổng.
4. **Hình vẽ khớp đề cho câu cũ.** 300 câu thêm ở v1.0.14 đã có hình theo số liệu (155 câu); 120 câu gốc, 134 câu kho cũ và các dạng bài sinh vẫn dùng 8 hình minh họa chung.
5. **Máy đọc được đáp số dạng biểu thức** trong bài tự luận, để bớt phần học sinh tự đối chiếu.
6. **Chỉ ra lỗi trong bài tự luận.** Gợi ý tầng 1 đã riêng cho từng câu (v1.0.13); bài tự luận, viết tay vẫn nhờ học sinh tự đối chiếu các ý.
7. **Thẻ ghi nhớ chi tiết cho lớp 6, 8, 9.** Bổ sung ví dụ và lỗi hay mắc cho thẻ của các lớp này; cho phép in bảng ôn tập từ các thẻ chưa nhớ.
8. **Dạng bài thứ ba cho mỗi mức**, kèm lời giải độc lập như `tests/templates2.test.ts`.

9. **Thuật ngữ theo SGK 2018.** Đổi đồng loạt "định lý" thành "định lí", "Vi-ét" thành "Viète" (cả tên chương); viết lại khoảng 36 lý do sai còn chỉ "thử lại" để nêu chỗ nhầm; chụp ảnh màn phản hồi, gợi ý.

## Đã làm

- **v1.0.14:** 300 câu biên soạn sẵn mới (15 câu mỗi chương, đủ 4 mức), 155 câu có hình vẽ theo đúng số liệu (đo lại trong test); đủ lời giải, gợi ý, lý do sai.
- **v1.0.13:** Lý do sai cho từng phương án của 90 câu trắc nghiệm kho bổ sung, lỗi hay mắc cho 44 câu điền đáp số; gợi ý tầng 1 riêng cho 120 câu gốc.
- **v1.0.12:** Thẻ ghi nhớ định nghĩa, công thức; 27 thẻ lớp 7 ưu tiên Cuối kỳ 1 và 36 thẻ công thức lớp 6, 8, 9.

- **v1.0.11:** Thêm 11 ví dụ mẫu cho 5 chương lớp 7, ưu tiên ôn Cuối kỳ 1.
- **v1.0.10:** Thêm 26 đề Toán lớp 7, ưu tiên 14 đề Cuối kỳ 1; nút lọc nhanh Cuối kỳ 1 lớp 7.

- **v1.0.8:** Phòng thí nghiệm hình học và đồ thị tương tác; báo cáo tuần/tháng cho phụ huynh, in và xuất PDF.
- **v1.0.9:** Kho 33 đề thi chọn lọc lớp 6–9; làm bài ra giấy, chụp hoặc tải ảnh để chấm bằng AI hay chấm ngoại tuyến.
- **v1.0.7:** Mục Cài đặt có đổi mật khẩu, cập nhật, số phiên bản; bỏ ô khóa AI chưa dùng được.
- **v1.0.6:** Dạng bài thứ hai cho mỗi mức (160 dạng); 134 câu biên soạn bổ sung.
- **v1.0.5:** Chỉ ra lỗi sai cho mọi câu trắc nghiệm, điền đáp số trong kho; giải lại độc lập toàn bộ kho.
- **v1.0.4:** Kiểm tra đầu vào và câu bù kiến thức nền; tự đối chiếu bài tự luận, viết tay; đề kiểm tra không lặp.
- **v1.0.3:** 80 dạng bài sinh (20 chương × 4 mức) có kiểm tra đáp án độc lập; chỉ ra lỗi sai cụ thể; sao lưu và tự khôi phục dữ liệu học.
- **v1.0.2:** Bài học hôm nay; lịch ôn 1, 3, 7, 14, 30 ngày; số liệu ngày, tuần, tháng đúng; nhận số viết kiểu 10.000.

## Tham khảo (xem ngày 23/12/2026)

- [Khan Academy trên App Store Việt Nam](https://apps.apple.com/vn/app/khan-academy/id469863705?l=vi): 4,6 sao, khoảng 3,9 nghìn lượt. Người dùng khen dễ hiểu; app gợi ý kỹ năng nên luyện tiếp.
- [VioEdu Học sinh](https://apps.apple.com/app/id1504040583): 3,7 sao, 203 lượt. Có nhiệm vụ hằng tuần; bị chê giao diện khó dùng. Bài học: ít bước, một nút để bắt đầu.
- [IXL trên Trustpilot](https://www.trustpilot.com/review/ixl.com?page=6): 1,1 sao, 809 lượt (trang ghi hãng không mời đánh giá nên có thể không đại diện). Chê nhiều nhất là sai một câu bị trừ nhiều điểm. Vì vậy app này không trừ điểm khi sai.
- [Math Academy](https://mathacademy.com/how-our-ai-works): kiểm tra đầu vào thích ứng, ôn ngắt quãng, độ khó sao cho đúng khoảng 80%. Đây là mô tả của hãng.
- [Nghiên cứu luyện tập xen kẽ, lớp 7](https://ies.ed.gov/ncee/wwc/Study/89950): 63 học sinh, sau 30 ngày nhóm xen kẽ đạt 65 so với 29 ở bài hệ số góc và 84 so với 54 ở bài đồ thị. Một nghiên cứu nhỏ, nhưng thiết kế đạt chuẩn của WWC.
- HOCMAI: chưa xem được trang đánh giá.
