# Ý tưởng cho các bản sau

Mỗi bản lấy một hoặc hai mục từ trên xuống, làm trọn vẹn rồi chuyển xuống "Đã làm".
Chỉ học cách làm của app khác; không chép đề bài, lời giải hay hình ảnh của họ.

## Ưu tiên

1. **An toàn dữ liệu học.** Khi tệp dữ liệu hỏng, `loadDatabase` hiện tạo dữ liệu mới và ghi đè lên tệp cũ. Cần giữ một bản sao lưu gần nhất, thử đọc bản đó trước, và không ghi đè tệp hỏng.
2. **Bộ sinh bài có 4 mức thật.** Hiện 16/20 chương chỉ có một dạng bài cho cả bốn mức (bảng `GENERATOR_LEVELS` trong `src/data/mathContent.ts`). Mỗi bản làm 2 đến 4 chương: thêm dạng cho mức 1, 3, 4, rồi cập nhật bảng.
3. **Chỉ ra lỗi sai cụ thể.** Phương án nhiễu nên đến từ lỗi học sinh hay mắc (quên đổi dấu, quên 2AB, nhầm chu vi với diện tích) và mỗi phương án có một câu giải thích vì sao sai. Hiện phương án nhiễu chỉ là số lân cận.
4. **Kiểm tra đầu vào.** Khoảng 12 câu, đúng thì khó hơn, sai thì lùi về kiến thức nền, kể cả của lớp dưới. Kết quả là danh sách chương cần bù, dùng luôn cho "Bài học hôm nay".
5. **Chấm tự luận chặt hơn.** Hiện chấm theo từ khóa nên gõ dấu "=" cũng được điểm, và bài viết tay chỉ cần nộp ảnh là được nửa điểm. Nên để học sinh tự đối chiếu từng tiêu chí sau khi xem lời giải.
6. **Đề kiểm tra không lặp.** Đề 45 và 60 phút luôn lấy câu theo cùng thứ tự trong kho, nên lần nào cũng gần như một đề.
7. **Bản đồ kiến thức nền.** Nối mỗi chương với chương cần biết trước; sai nhiều thì gợi ý ôn đúng chỗ hổng.
8. **Hình vẽ khớp đề.** Các hình hiện là hình minh họa chung. Vẽ theo số liệu của từng câu, thêm hình góc kề bù, tứ giác, tiếp tuyến, tứ giác nội tiếp.
9. **Báo cáo tuần cho phụ huynh.** Một trang in được: số ngày học, chương tiến bộ, chương cần giúp.
10. **Cài đặt chấm ảnh bằng AI** đang có ô nhập khóa nhưng chưa có chức năng phía sau. Làm thật hoặc bỏ ô này.

## Đã làm

- **v1.0.2:** Bài học hôm nay; lịch ôn 1, 3, 7, 14, 30 ngày; số liệu ngày, tuần, tháng đúng; nhận số viết kiểu 10.000.

## Tham khảo (xem ngày 23/12/2026)

- [Khan Academy trên App Store Việt Nam](https://apps.apple.com/vn/app/khan-academy/id469863705?l=vi): 4,6 sao, khoảng 3,9 nghìn lượt. Người dùng khen dễ hiểu; app gợi ý kỹ năng nên luyện tiếp. Mục 4, 7.
- [VioEdu Học sinh](https://apps.apple.com/app/id1504040583): 3,7 sao, 203 lượt. Có nhiệm vụ hằng tuần; bị chê giao diện khó dùng. Bài học: ít bước, một nút để bắt đầu.
- [IXL trên Trustpilot](https://www.trustpilot.com/review/ixl.com?page=6): 1,1 sao, 809 lượt (trang ghi hãng không mời đánh giá nên có thể không đại diện). Chê nhiều nhất là sai một câu bị trừ nhiều điểm. Vì vậy app này không trừ điểm khi sai.
- [Math Academy](https://mathacademy.com/how-our-ai-works): kiểm tra đầu vào thích ứng, ôn ngắt quãng, độ khó sao cho đúng khoảng 80%. Đây là mô tả của hãng. Mục 4, 7.
- [Nghiên cứu luyện tập xen kẽ, lớp 7](https://ies.ed.gov/ncee/wwc/Study/89950): 63 học sinh, sau 30 ngày nhóm xen kẽ đạt 65 so với 29 ở bài hệ số góc và 84 so với 54 ở bài đồ thị. Một nghiên cứu nhỏ, nhưng thiết kế đạt chuẩn của WWC.
- HOCMAI: chưa xem được trang đánh giá.
