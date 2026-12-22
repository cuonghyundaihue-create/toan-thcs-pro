# Đặc tả Kỹ thuật (SRS) - Toán THCS Pro
**Phiên bản:** v1.0.0
**Nền tảng:** Windows (x64)
**Ngày lập:** 2024
**Người lập:** Kỹ sư Kiến trúc Phần mềm Giáo dục

## 1. Tổng quan Sản phẩm & Cảm hứng
**Toán THCS Pro** là ứng dụng desktop học tập tương tác dành cho học sinh cấp 2 (Lớp 6-9), phát triển dựa trên chương trình Giáo dục phổ thông (GDPT) 2018. Sản phẩm kết hợp các phương pháp sư phạm hiện đại và công nghệ tiên tiến để tạo trải nghiệm học tập cá nhân hóa.

### Nguồn cảm hứng:
*   **Khan Academy:** Hệ thống cộng đồng bài giảng video ngắn, tập trung vào kỹ năng cốt lõi và lộ trình học tập linh hoạt.
*   **Duolingo Math:**Gamification mạnh mẽ (XP, Streak, Huechieu) và thuật toán thích ứng (Adaptive Learning) để điều chỉnh độ khó theo năng lực học sinh.
*   **Brilliant:** Tiếp cận toán học qua tư duy trực quan, các vấn đề thực tế và sư giải pháp từng bước.
*   **VioEdu/OLM:** Thư viện ngân hàng câu hỏi lớn, đề thi thử chuẩn hóa, và hệ thống câu hỏi tham số hóa (parametric questions) đặc thù thị trường Việt Nam.

## 2. Kiến Trúc Kỹ Thuật
Ứng dụng được xây dựng theo kiến trúc **Electron** để đảm bảo hiệu năng hiển thị và khả năng đóng gói đa nền tảng, với trọng tâm tối ưu hóa cho Windows.

*   **Nền tảng chính:** Electron (Main process & Renderer process).
*   **Framework Frontend:** React 18+ + Vite 5 (build tool nhanh).
*   **Ngôn ngữ:** TypeScript (đảm bảo type-safety cho logic toán học và dữ liệu).
*   **Styling:** Tailwind CSS (design system nhất quán, responsive).
*   **Render Toán học:** KaTeX (Hiển thị công thức, phương trình trực quan và nhanh).
*   **Canvas Tương tác:** Konva.js hoặc react-konva (cho phần viết tay).
*   **Cất trữ dữ liệu:** SQLite (thông qua better-sqlite3) lưu trữ tiến độ, bài làm, và ngân hàng câu hỏi cục bộ.
*   **Cập nhật tự động:** `electron-updater` (chế độ Silent/Auto-downloader).
*   **Trình cài đặt:** NSIS (1-click installer, hỗ trợ tắt/open/start).

**Sơ đồ luồng dữ liệu chính:**
`UI (React)` -> `API Layer (TypeScript)` -> `Local DB (SQLite)` / `Math Engine (Parametric Generator)` -> `Results/Evaluation`

## 3. Cấu Trúc Nội Dung GDPT 2018 (4 Khối)
Nội dung được chia sẻ cấp bậc, mỗi khối lớp gồm 5 chương trọng tâm, chuẩn hóa mã hóa câu hỏi.

### Lớp 6
1.  **Số tự nhiên & Tập hợp:** Các phép tính, ước và bội số, biểu diễn tập hợp.
2.  **Phân số & So sánh:** Rút gọn, quy đồng, số dương/số yếu.
3.  **Hình học phẳng cơ bản:** Điểm, đường thẳng, góc, hình học phẳng cơ bản (đường tròn, đa giác).
4.  **Mở rộng tập hợp số:** Số âm, số hữu tỉ, trục số.
5.  **Thống kê & Xác suất đơn giản:** Thông tin biểu đồ, dữ liệu thực tế.

### Lớp 7
1.  **Số hữu tỉ (Rational Numbers):** Phép tính, giá trị tuyệt đối, thứ tự.
2.  **Hai đường thẳng vuông góc //:** Định nghĩa, vẽ, tính chất, hình thoi.
3.  **Tam giác:** Tổng góc, đường trung tuyến/perpendicular, các trường hợp bằng nhau.
4.  **Đại số thức & Đa thức:** Cộng trừ nhân chia đa thức, hằng số đơn.
5.  **Định lý Pythagoras:** Áp dụng trong tam giác vuông, chứng minh hình học.

### Lớp 8
1.  **Chứng minh nhiều ngôi sao & Đa thức bậc hai:** Các biến và đa thức.
2.  **Phân thức đại số:** Phép quy đồng, tính chất.
3.  **Hàm số bậc nhất & Đồ thị:** Khái niệm hàm, vẽ đồ thị, tối ưu đơn giản.
4.  **Hình học không gian cơ bản cho hình lăng trụ & Chóp:** Diện tích, thể tích.
5.  **Phương trình & Bất phương trình bậc nhất:** Giải, bất phương trình trị tuyệt đối.

### Lớp 9
1.  **Căn bậc hai & Căn bậc ba:** Tính chất, rút gọn, phương trình chứa căn.
2.  **Tam giác vuông & Cơ học học:** Các trường hợp đồng dạng, tỷ lệ đường phân giác.
3.  **Đường tròn:** Góc nội tiếp, tiếp tuyến, dây cung và cung.
4.  **Hàm số bậc ba & Đồ thị:** Khái niệm, vẽ đồ thị, tính cực trị, hình sinh.
5.  **Phương trình bậc hai & Bất phương trình bậc hai:** Công thức nghiệm, mối liên hệ Viet, ứng dụng kinh tế/thực tế.

## 4. Cơ Chế Ngân Hàng Câu Hỏi & Sinh Bài Tham Số Hóa
Hệ thống dữ liệu được thiết kế để tạo ra gần như vô hạn các bài toán từ một mẫu.

*   **4 Cấp Độ Khó (Bloom's Taxonomy Adapted):**
    1.  **Nhận biết (Basic):** Tính toán đơn, định nghĩa, công thức trực tiếp.
    2.  **Thông hiểu (Understanding):** Giải thích hiện tượng, áp dụng quy tắc đã biết.
    3.  **Vận dụng (Application):** Kết hợp các kiến thức, giải quyết bài tập công thức có biến.
    4.  **Vận dụng cao (Analysis/Creation):** Chứng minh hình học phức tạp, bài toán tối ưu, ứng dụng liên môn.

*   **Bộ Sinh Bài Toán Tham Số Hóa (Parametric Question Generator):**
    *   Mỗi câu hỏi được định nghĩa là một `Template` với các biến (variables) và ràng buộc (constraints).
    *   *Ví dụ:* Thay vì lưu 100 câu "Tính x + y", hệ thống lưu `Template: x + y = z` và các giới hạn范围 cho x, y, z.
    *   Engine sẽ tự động sinh ra các bộ số `x`, `y` khác nhau, đảm bảo đáp án nguyên (số học phù hợp THCS) và đa dạng độ khó.
    *   **Lợi ích:** Tiếng ồn (Noise reduction) khi học sinh làm bài nhiều lần, giữ được độ mới mẻ.

## 5. 4 Hình Thức Làm Bài
1.  **Trắc nghiệm (MCQ):** Đáp án cố định, đánh giá nhanh, điểm thưởng tốc độ cao.
2.  **Điền đáp án (Fill-in-the-blank):** Giới hạn nhập (số, phân số, đơn vị), tự động định dạng output.
3.  **Tự luận & Công thức (Structured Essay):**
    *   Thanh công cụ toán học chuyên dụng (nhập căn, phân số, vectơ).
    *   **Rubric tự động:** Hệ thống phân tích từ khóa và logic bước (Step-by-step verification), không chỉ xem đáp án cuối. Cấp điểm theo từng bước giải.
4.  **Viết Tay (Handwriting on Canvas):**
    *   Canvas với **ô ly** (dành cho hình học) hoặc **kẻ ngang** (dành cho giải tích/tài liệu).
    *   Cảm giác bút mượt mà, hỗ trợ chuột/bút vẽ.
    *   Tính năng **Tải ảnh bài làm** (OCR chuẩn hóa) hoặc export PNG/PDF để giáo viên xem trực tiếp.

## 6. Đánh Giá Năng Lực & Gamification
Nguyên tắc cốt lõi: **"Có tổng là có chi tiết" (Aggregation & Drilling Down)**

*   **Bảng Tổng Quan (Aggregate):**
    *   **Năng lực tổng:** Chỉ số IQ Toán học (tương quan điểm trung bình 4 cấp độ).
    *   **XP (Experience Points):** Tổng điểm tích lũy toàn khóa.
    *   **Streak (Chuỗi ngày liên tục):** Mức độ hài lòng/cuồng nhiệt học tập.
    *   **Huy chứng (Badges):** Đạt thành tích cụ thể (vd: "Master Pythagoras", "Sinh viên cấp tốc").

*   **Chi Tiết Hóa (Drilling Down):**
    *   Khi click vào chỉ số tổng, hiển thị radar chart (Biểu đồ radar) cho 5 kỹ năng (Đại số, Hình học, Thống kê, Số học, Logic).
    *   Mỗi kỹ năng lại có thể xét đến từng chương trong mỗi khối.
    *   *Ví dụ:* "Nguy cơ kém -> Vận dụng cao -> Hình học -> Đường tròn". Hệ thống sẽ gợi ý bài tập bổ trợ chính xác.

*   **Bảng Xếp Hạng (Leaderboard):**
    *   Theo tuần/tháng/năm.
    *   Đặt dựa trên điểm **Tốc độ & Độ chính xác** (Speed & Accuracy Score = Accuracy * TimeFactor).

## 7. Quy Trình Cập Nhật & Lộ Trình Phát Hành

### 7.1 Silent Auto-Update (Cập nhật tự động ngầm)
*   **Cơ chế:** Trình quản lý `electron-updater` sẽ chạy background task, kiểm tra server chính.
*   **Chế độ:** Silent mode. Người dùng không cần thao tác gì.
*   **Luồng:**
    1.  App khởi động -> Check version server.
    2.  Có bản mới -> Download Installer (`.nsis`) hoặc Delta update files.
    3.  Lưu xuống `AppData` -> Auto-apply khi app đóng (Next Restart) hoặc hot-swap (nếu module độc lập).
    4.  Lưu token bản quyền/ngày cập nhật vào Local DB.

### 7.2 Lộ Trình Phát Hành Hàng Ngày (Daily Build Strategy)
Để phát triển nhanh và ổn định ở v1.0.0, áp dụng quy trình CI/CD:

*   **Hằng ngày (06:00):**
    *   Trigger CI pipeline từ repository (Git).
    *   Chạy Unit Tests & E2E tests (Viết lại logic toán học).
    *   Build bản Windows x64 (.nsi - 1-click installer).
*   **Kiểm Duyệt:**
    *   QA kiểm tra 1 bản build đóng gói thử (staging).
    *   Test việc Auto-update lên staging server.
*   **Xuất Bản (Release):**
    *   Push bản chính thức vào CDN.
    *   Muốn user chính thức nhận bản cập nhật => Chỉ cần push tag `vX.Y.Z` vào Git, pipeline sẽ đẩy lên Server Update.
    *   *Mục tiêu:* Mỗi ngày có ít nhất 1 bản update về nội dung (thêm 5-10 câu hỏi mẫu sinh tham số hóa) hoặc fix bug.
*   **Phản hồi:** Người dùng gửi Log crash (Auto-crash report) về server cho đội Dev Debug nhanh.

---
**Ghi chú kỹ thuật cho đội phát triển:**
*   Đảm bảo tính riêng tư: Dữ liệu học tập chỉ lưu cục bộ (SQLite) trừ khi đồng bộ cloud (Cloud Sync Option).
*   Chống gian lận: Cảnh báo khi người dùng cố gắng copy/paste vào ô nhập tự luận.
