---
name: lemo-opuscar
description: Làm phim hoạt hình ngắn hoàn toàn bằng mã, chọn trong 99 phong cách của thư viện Lemo-Opuscar (bảng phấn, bảng trắng, bản vẽ kỹ thuật, màu nước, pixel...). Dùng khi người dùng muốn video, phim ngắn, clip giảng bài, hoạt hình giải thích một bài Toán, hoặc nhắc "Lemo", "Lemo Opuska", "Lemo Opuscar". Không dùng để cắt ghép video có sẵn.
---

# Lemo-Opuscar

Thư viện gốc: https://github.com/lemomo-ai/lemo-opuscar (Lemomo, LemoLab). Mã theo MIT, tài liệu theo CC BY-NC 4.0. Kho này chỉ giữ tệp gọi, không chép thư viện.

1. Chạy `sh .claude/skills/lemo-opuscar/scripts/chuan-bi.sh` (thêm `voice` nếu phim có lời đọc, `music` nếu cần nhạc cụ gảy). Dòng cuối in `LIB=<đường dẫn>`. Nếu có dòng `export PATH=...` thì đặt nó trước khi dựng phim.
2. Đọc `$LIB/AGENTS.md` rồi làm theo, dùng phần "What changes in skill mode" trong `$LIB/plugin/skills/lemo-opuscar/SKILL.md`. Bỏ qua bước 1 và 2 của tệp đó, vì chuan-bi.sh đã làm.

Riêng dự án này:
- Nói chuyện và viết chữ trong phim bằng tiếng Việt, không hỏi lại ngôn ngữ. Kiểm tra phông có đủ dấu tiếng Việt trước khi dựng.
- Giải lại mọi phép tính và đáp số trong phim trước khi dựng.
- Đặt thư mục phim ngoài repo. Không commit phim hay thư viện, không đưa vào bản cài của app khi người dùng chưa yêu cầu.
- Phong cách có dấu ✦ cần công cụ tạo ảnh riêng; đề xuất phong cách khác trước.
- Giọng đọc edge-tts gửi lời thoại sang Microsoft; nói cho người dùng biết trước khi dùng.
