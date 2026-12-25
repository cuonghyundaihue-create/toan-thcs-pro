import { describe, expect, it } from "vitest";
import { changePassword, createInitialDb, loginUser } from "../src/services/storage";

const setup = async () => {
  const db = await createInitialDb();
  return { db, user: db.users[0] };
};

describe("Đổi mật khẩu", () => {
  it("đổi xong thì mật khẩu mới vào được, mật khẩu cũ không vào được, dữ liệu học giữ nguyên", async () => {
    const { db, user } = await setup();
    const res = await changePassword(db, user.id, { current: "123456", next: "mimi2026", confirm: "mimi2026" });
    if (!res.ok) throw new Error(res.error);
    expect((await loginUser(res.db, user.username, "mimi2026")).ok).toBe(true);
    expect((await loginUser(res.db, user.username, "123456")).ok).toBe(false);
    const after = res.db.users[0];
    expect({ ...after, passwordHash: "", passwordSalt: "" }).toEqual({ ...user, passwordHash: "", passwordSalt: "" });
    expect(after.passwordSalt).not.toBe(user.passwordSalt);
    expect(res.db.submissions).toEqual(db.submissions);
  });

  it("từ chối khi sai mật khẩu đang dùng, quá ngắn, nhập lại không khớp hoặc trùng mật khẩu cũ", async () => {
    const { db, user } = await setup();
    for (const input of [
      { current: "sai", next: "mimi2026", confirm: "mimi2026" },
      { current: "123456", next: "abc", confirm: "abc" },
      { current: "123456", next: "mimi2026", confirm: "mimi2027" },
      { current: "123456", next: "123456", confirm: "123456" }
    ]) {
      expect((await changePassword(db, user.id, input)).ok).toBe(false);
    }
  });
});
