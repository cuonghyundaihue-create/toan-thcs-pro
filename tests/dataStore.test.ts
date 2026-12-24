import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { DB_FILE, readStore, writeStore } from "../electron/dataStore";
import { createInitialDb, reviveDatabase } from "../src/services/storage";

let dir: string;
const main = () => path.join(dir, DB_FILE);
const db = (note: string) => JSON.stringify({ version: 1, users: [{ id: "u1" }], note });
const noteOf = (raw: string | null) => (raw ? JSON.parse(raw).note : null);
const day = (d: number) => new Date(2026, 11, d, 9);

beforeEach(() => {
  dir = fs.mkdtempSync(path.join(os.tmpdir(), "toan-thcs-"));
});
afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

describe("Lưu dữ liệu học an toàn", () => {
  it("máy mới chưa có dữ liệu thì trả về null; ghi xong đọc lại đúng", () => {
    expect(readStore(dir)).toBeNull();
    expect(writeStore(dir, db("a"))).toBe(true);
    expect(noteOf(readStore(dir))).toBe("a");
  });

  it("tệp chính bị cụt hoặc rỗng: tự lấy lại bản ngay trước và giữ tệp hỏng", () => {
    for (const broken of ["", db("b").slice(0, 20), "\u0000\u0000\u0000", "{}", '{"users":[]}']) {
      writeStore(dir, db("a"));
      writeStore(dir, db("b"));
      fs.writeFileSync(main(), broken);
      expect(noteOf(readStore(dir))).toBe("a");
      expect(noteOf(fs.readFileSync(main(), "utf-8"))).toBe("a");
    }
    expect(fs.readdirSync(dir).filter((f) => f.includes(".hong-")).length).toBeGreaterThan(0);
  });

  it("mất điện giữa hai bước đổi tên: lấy bản vừa ghi xong", () => {
    writeStore(dir, db("a"));
    fs.renameSync(main(), `${main()}.bak`);
    fs.writeFileSync(`${main()}.tmp`, db("b"));
    expect(noteOf(readStore(dir))).toBe("b");
  });

  it("mất điện khi đang ghi tệp tạm: tệp chính không bị ảnh hưởng", () => {
    writeStore(dir, db("a"));
    fs.writeFileSync(`${main()}.tmp`, db("b").slice(0, 10));
    expect(noteOf(readStore(dir))).toBe("a");
  });

  it("cả tệp chính và bản ngay trước đều hỏng: lấy bản sao theo ngày mới nhất", () => {
    writeStore(dir, db("ngày 1"), day(1));
    writeStore(dir, db("ngày 2"), day(2));
    writeStore(dir, db("ngày 3"), day(3));
    fs.writeFileSync(main(), "x");
    fs.writeFileSync(`${main()}.bak`, "x");
    expect(noteOf(readStore(dir))).toBe("ngày 2");
  });

  it("giữ tối đa 7 bản sao theo ngày, mỗi ngày một bản", () => {
    for (let d = 1; d <= 12; d++) for (const k of ["s", "c"]) writeStore(dir, db(`${d}${k}`), day(d));
    const files = fs.readdirSync(path.join(dir, "backups")).sort();
    expect(files).toHaveLength(7);
    expect(files[6]).toBe("toan-thcs-db-2026-12-12.json");
  });

  it("mọi bản đều hỏng: không xóa gì, trả về null", () => {
    fs.writeFileSync(main(), "hỏng");
    expect(readStore(dir)).toBeNull();
    const kept = fs.readdirSync(dir).find((f) => f.includes(".hong-"))!;
    expect(fs.readFileSync(path.join(dir, kept), "utf-8")).toBe("hỏng");
  });

  it("không ghi đè dữ liệu tốt bằng nội dung không hợp lệ", () => {
    writeStore(dir, db("a"));
    expect(writeStore(dir, "")).toBe(false);
    expect(writeStore(dir, '{"users":[]}')).toBe(false);
    expect(noteOf(readStore(dir))).toBe("a");
  });

  it("có tệp mà không mở được thì báo lỗi, không coi là máy mới", () => {
    fs.mkdirSync(main()); // đọc một thư mục luôn báo lỗi, giống tệp đang bị khóa
    expect(() => readStore(dir)).toThrow();
  });
});

describe("Đọc dữ liệu của bản cũ", () => {
  it("dữ liệu v1.0.0 và v1.0.1 (chưa có mốc tuần, tháng) vẫn dùng được, trường lạ được giữ nguyên", async () => {
    const now = await createInitialDb();
    const old = JSON.parse(JSON.stringify(now));
    for (const u of old.users) {
      delete u.xpWeekKey;
      delete u.xpMonthKey;
      delete u.focusChapterId;
      delete u.lastDailyDate;
      u.truongLa = "giữ";
    }
    old.goiKhac = { hoa: 1 };
    const got = reviveDatabase(JSON.stringify(old))! as unknown as typeof old;
    expect(got.users[0].xp).toBe(old.users[0].xp);
    expect(got.users[0].truongLa).toBe("giữ");
    expect(got.goiKhac).toEqual({ hoa: 1 });
    expect(got.submissions).toEqual(old.submissions);
    expect(reviveDatabase("hỏng")).toBeNull();
  });
});
