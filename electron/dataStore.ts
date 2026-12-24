import fs from "node:fs";
import path from "node:path";

/**
 * Lưu dữ liệu học an toàn. Không phụ thuộc Electron để kiểm tra được bằng test.
 *
 * - Ghi: ghi ra tệp tạm và đẩy hẳn xuống đĩa, giữ bản ngay trước đó (.bak), rồi mới thay tệp chính.
 * - Mỗi ngày giữ một bản sao trong thư mục backups, tối đa 7 bản.
 * - Đọc: tệp chính hỏng thì cất riêng (không xóa) và tự lấy bản sao còn đọc được mới nhất.
 */
export const DB_FILE = "toan-thcs-db.json";
const KEEP_DAILY = 7;

export function isUsable(raw: string): boolean {
  try {
    const data = JSON.parse(raw);
    return Boolean(data) && Array.isArray(data.users) && data.users.length > 0;
  } catch {
    return false;
  }
}

function writeDurably(file: string, raw: string) {
  const fd = fs.openSync(file, "w");
  try {
    fs.writeFileSync(fd, raw, "utf-8");
    fs.fsyncSync(fd);
  } finally {
    fs.closeSync(fd);
  }
}

function dayStamp(now: Date): string {
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

function dailyBackups(dir: string): string[] {
  const folder = path.join(dir, "backups");
  if (!fs.existsSync(folder)) return [];
  return fs
    .readdirSync(folder)
    .filter((f) => /^toan-thcs-db-\d{4}-\d{2}-\d{2}\.json$/.test(f))
    .sort()
    .reverse()
    .map((f) => path.join(folder, f));
}

/**
 * Trả về nội dung dữ liệu, hoặc null khi máy chưa từng có dữ liệu dùng được.
 * Nếu tệp có đó mà không mở được (ví dụ đang bị chương trình khác khóa) thì báo lỗi,
 * để ứng dụng không hiểu nhầm là máy mới rồi ghi đè.
 */
export function readStore(dir: string, now: Date = new Date()): string | null {
  const main = path.join(dir, DB_FILE);
  let damaged = false;
  if (fs.existsSync(main)) {
    const raw = fs.readFileSync(main, "utf-8");
    if (isUsable(raw)) return raw;
    damaged = true;
  }
  const candidates = [`${main}.tmp`, `${main}.bak`, ...dailyBackups(dir)];
  for (const file of candidates) {
    let raw: string;
    try {
      raw = fs.readFileSync(file, "utf-8");
    } catch {
      continue;
    }
    if (!isUsable(raw)) continue;
    if (damaged) fs.renameSync(main, path.join(dir, `toan-thcs-db.hong-${now.getTime()}.json`));
    writeDurably(main, raw);
    return raw;
  }
  if (damaged) fs.renameSync(main, path.join(dir, `toan-thcs-db.hong-${now.getTime()}.json`));
  return null;
}

export function writeStore(dir: string, raw: string, now: Date = new Date()): boolean {
  if (!isUsable(raw)) return false;
  const main = path.join(dir, DB_FILE);
  const tmp = `${main}.tmp`;
  writeDurably(tmp, raw);
  if (fs.existsSync(main)) {
    try {
      backupOncePerDay(dir, main, now);
    } catch {
      // Không sao lưu được (ví dụ hết chỗ) thì vẫn phải lưu bài học sinh vừa làm.
    }
    fs.renameSync(main, `${main}.bak`);
  }
  fs.renameSync(tmp, main);
  return true;
}

function backupOncePerDay(dir: string, main: string, now: Date) {
  const folder = path.join(dir, "backups");
  const target = path.join(folder, `toan-thcs-db-${dayStamp(now)}.json`);
  if (fs.existsSync(target)) return;
  const current = fs.readFileSync(main, "utf-8");
  if (!isUsable(current)) return;
  fs.mkdirSync(folder, { recursive: true });
  writeDurably(target, current);
  for (const old of dailyBackups(dir).slice(KEEP_DAILY)) fs.unlinkSync(old);
}
