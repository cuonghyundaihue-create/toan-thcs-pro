// Đo mốc dữ liệu học tập: node scripts/do-moc.mjs
// Chỉ tính nội dung học (câu hỏi, bài học, hình) trong src/data và public/content; không tính mã, thư viện hay ảnh giao diện.
import fs from "node:fs";
import path from "node:path";

const GOAL = 100_000_000;
const size = (p) => {
  if (!fs.existsSync(p)) return 0;
  const stat = fs.statSync(p);
  return stat.isDirectory() ? fs.readdirSync(p).reduce((sum, f) => sum + size(path.join(p, f)), 0) : stat.size;
};
const parts = ["src/data", "public/content"].map((p) => [p, size(p)]);
const total = parts.reduce((sum, [, bytes]) => sum + bytes, 0);
for (const [p, bytes] of parts) console.log(`${p}: ${bytes} byte`);
console.log(`Tổng: ${(total / 1e6).toFixed(3)} MB / 100 MB (${((total / GOAL) * 100).toFixed(2)}%)`);
