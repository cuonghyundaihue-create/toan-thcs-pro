# Ý tưởng cho các bản sau

Mỗi bản lấy một hoặc hai mục từ trên xuống, làm trọn vẹn rồi chuyển xuống "Đã làm".
Chỉ học cách làm của app khác; không chép đề bài, lời giải hay hình ảnh của họ.

## Ưu tiên

1. **Chỉ ra lỗi sai cho câu biên soạn sẵn.** Bài sinh tự động đã có (`commonMistakes`); thêm cho các câu trắc nghiệm trong `questionBank.ts`, và viết lời giải độc lập cho các câu có đáp số.
2. **Bài học đầy đủ hơn.** Mỗi chương mới có 2 ví dụ mẫu; cần phủ hết các ý trong phần giới thiệu chương.
3. **Mỗi mức có thêm dạng bài.** Hiện mỗi mức một dạng (`src/data/mathTemplates.ts`); thêm dạng thứ hai, thứ ba, kèm lời giải trong `tests/templates.test.ts`.
4. **Kiểm tra đầu vào.** Khoảng 12 câu, đúng thì khó hơn, sai thì lùi về kiến thức nền, kể cả của lớp dưới. Kết quả là danh sách chương cần bù, dùng luôn cho "Bài học hôm nay".
5. **Chấm tự luận chặt hơn.** Hiện chấm theo từ khóa nên gõ dấu "=" cũng được điểm, và bài viết tay chỉ cần nộp ảnh là được nửa điểm. Nên để học sinh tự đối chiếu từng tiêu chí sau khi xem lời giải.
6. **Đề kiểm tra không lặp.** Đề 45 và 60 phút luôn lấy câu theo cùng thứ tự trong kho, nên lần nào cũng gần như một đề.
7. **Bản đồ kiến thức nền.** Nối mỗi chương với chương cần biết trước; sai nhiều thì gợi ý ôn đúng chỗ hổng.
8. **Hình vẽ khớp đề.** Các hình hiện là hình minh họa chung. Vẽ theo số liệu của từng câu, thêm hình góc kề bù, tứ giác, tiếp tuyến, tứ giác nội tiếp.
9. **Báo cáo tuần cho phụ huynh.** Một trang in được: số ngày học, chương tiến bộ, chương cần giúp.
10. **Cài đặt chấm ảnh bằng AI** đang có ô nhập khóa nhưng chưa có chức năng phía sau. Làm thật hoặc bỏ ô này.

## Đã làm

- **v1.0.3:** 80 dạng bài sinh (20 chương × 4 mức) có kiểm tra đáp án độc lập; chỉ ra lỗi sai cụ thể; sao lưu và tự khôi phục dữ liệu học.
- **v1.0.2:** Bài học hôm nay; lịch ôn 1, 3, 7, 14, 30 ngày; số liệu ngày, tuần, tháng đúng; nhận số viết kiểu 10.000.

## Tham khảo (xem ngày 23/12/2026)

- [Khan Academy trên App Store Việt Nam](https://apps.apple.com/vn/app/khan-academy/id469863705?l=vi): 4,6 sao, khoảng 3,9 nghìn lượt. Người dùng khen dễ hiểu; app gợi ý kỹ năng nên luyện tiếp. Mục 4, 7.
- [VioEdu Học sinh](https://apps.apple.com/app/id1504040583): 3,7 sao, 203 lượt. Có nhiệm vụ hằng tuần; bị chê giao diện khó dùng. Bài học: ít bước, một nút để bắt đầu.
- [IXL trên Trustpilot](https://www.trustpilot.com/review/ixl.com?page=6): 1,1 sao, 809 lượt (trang ghi hãng không mời đánh giá nên có thể không đại diện). Chê nhiều nhất là sai một câu bị trừ nhiều điểm. Vì vậy app này không trừ điểm khi sai.
- [Math Academy](https://mathacademy.com/how-our-ai-works): kiểm tra đầu vào thích ứng, ôn ngắt quãng, độ khó sao cho đúng khoảng 80%. Đây là mô tả của hãng. Mục 4, 7.
- [Nghiên cứu luyện tập xen kẽ, lớp 7](https://ies.ed.gov/ncee/wwc/Study/89950): 63 học sinh, sau 30 ngày nhóm xen kẽ đạt 65 so với 29 ở bài hệ số góc và 84 so với 54 ở bài đồ thị. Một nghiên cứu nhỏ, nhưng thiết kế đạt chuẩn của WWC.
- HOCMAI: chưa xem được trang đánh giá.
