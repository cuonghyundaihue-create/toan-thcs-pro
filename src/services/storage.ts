import { DatabaseState, Grade, SubmissionRecord, UserProfile } from "../types";

const STORAGE_KEY = "toan_thcs_pro_db_v1";

function toHex(buf: ArrayBuffer): string {
  return Array.from(new Uint8Array(buf))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function hashPassword(password: string, salt?: string): Promise<{ hash: string; salt: string }> {
  if (typeof window !== "undefined" && window.mathApp?.hashPassword) {
    return window.mathApp.hashPassword(password, salt);
  }
  const s =
    salt ||
    Array.from(crypto.getRandomValues(new Uint8Array(16)))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: enc.encode(s), iterations: 100000, hash: "SHA-512" },
    keyMaterial,
    256
  );
  return { hash: toHex(bits), salt: s };
}

export async function verifyPassword(password: string, hash: string, salt: string): Promise<boolean> {
  if (typeof window !== "undefined" && window.mathApp?.verifyPassword) {
    return window.mathApp.verifyPassword(password, hash, salt);
  }
  const derived = await hashPassword(password, salt);
  return derived.hash === hash;
}

export function todayStr(d: Date = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function weekKey(now: Date = new Date()): string {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // lùi về thứ Hai
  return todayStr(d);
}

export function monthKey(now: Date = new Date()): string {
  return todayStr(now).slice(0, 7);
}

/**
 * Đưa XP tuần / tháng về đúng kỳ hiện tại. Hồ sơ từ bản cũ chưa có mốc kỳ và XP tuần, tháng
 * ở đó cộng dồn mãi, nên lần đầu được tính lại từ các bài đã nộp. Tổng XP không đổi.
 */
export function rolloverXp(user: UserProfile, submissions: SubmissionRecord[], now: Date = new Date()): UserProfile {
  const wk = weekKey(now);
  const mk = monthKey(now);
  if (user.xpWeekKey === wk && user.xpMonthKey === mk) return user;
  const sumWhere = (inPeriod: (d: Date) => boolean) =>
    submissions
      .filter((s) => s.userId === user.id && inPeriod(new Date(s.submittedAt)))
      .reduce((acc, s) => acc + s.xpEarned, 0);
  return {
    ...user,
    weeklyXp: user.xpWeekKey === wk ? user.weeklyXp : user.xpWeekKey ? 0 : sumWhere((d) => weekKey(d) === wk),
    monthlyXp: user.xpMonthKey === mk ? user.monthlyXp : user.xpMonthKey ? 0 : sumWhere((d) => monthKey(d) === mk),
    xpWeekKey: wk,
    xpMonthKey: mk
  };
}

/** Cập nhật chuỗi ngày học theo ngày hôm nay (gọi nhiều lần trong ngày không đổi kết quả). */
export function bumpStreak(user: UserProfile, now: Date = new Date()): UserProfile {
  const today = todayStr(now);
  if (user.lastActiveDate === today) return user;
  const diffDays = Math.round((new Date(today).getTime() - new Date(user.lastActiveDate).getTime()) / 86400000);
  return { ...user, lastActiveDate: today, streakDays: diffDays === 1 ? user.streakDays + 1 : 1 };
}

function buildSeedSubmissions(userId: string): SubmissionRecord[] {
  const now = Date.now();
  const day = 86400000;
  return [
    {
      id: "seed-sub-1",
      userId,
      mode: "practice",
      title: "Luyện tập: Đa thức nhiều biến & Hằng đẳng thức",
      grade: 8,
      chapterId: "g8-c1",
      startedAt: new Date(now - 2 * day).toISOString(),
      submittedAt: new Date(now - 2 * day + 600000).toISOString(),
      durationSeconds: 600,
      score10: 9.0,
      totalPoints: 4.5,
      maxPoints: 5,
      correctCount: 4,
      totalQuestions: 4,
      xpEarned: 110,
      attempts: [
        {
          questionId: "q-g8c1-1",
          grade: 8,
          chapterId: "g8-c1",
          chapterTitle: "Đa thức nhiều biến & Hằng đẳng thức đáng nhớ",
          difficulty: 1,
          type: "mcq",
          prompt: "Khai triển $(x + 3)^2$ ta được:",
          selectedOptionIndex: 2,
          score: 1,
          maxScore: 1,
          isCorrect: true,
          feedback: "Chính xác!",
          finalAnswerDisplay: "$x^2 + 6x + 9$",
          solutionSteps: ["$(x + 3)^2 = x^2 + 6x + 9$."],
          timestamp: new Date(now - 2 * day).toISOString()
        },
        {
          questionId: "q-g8c1-2",
          grade: 8,
          chapterId: "g8-c1",
          chapterTitle: "Đa thức nhiều biến & Hằng đẳng thức đáng nhớ",
          difficulty: 1,
          type: "short_answer",
          prompt: "Tính nhanh $51^2 - 49^2$.",
          userAnswerText: "200",
          score: 1,
          maxScore: 1,
          isCorrect: true,
          feedback: "Xuất sắc!",
          finalAnswerDisplay: "$200$",
          solutionSteps: ["$(51 - 49)(51 + 49) = 200$."],
          timestamp: new Date(now - 2 * day).toISOString()
        },
        {
          questionId: "q-g8c1-3",
          grade: 8,
          chapterId: "g8-c1",
          chapterTitle: "Đa thức nhiều biến & Hằng đẳng thức đáng nhớ",
          difficulty: 2,
          type: "mcq",
          prompt: "Phân tích đa thức $x^2 - 16$ thành nhân tử:",
          selectedOptionIndex: 2,
          score: 1,
          maxScore: 1,
          isCorrect: true,
          feedback: "Chính xác!",
          finalAnswerDisplay: "$(x - 4)(x + 4)$",
          solutionSteps: ["$x^2 - 16 = (x - 4)(x + 4)$."],
          timestamp: new Date(now - 2 * day).toISOString()
        },
        {
          questionId: "q-g8c1-5",
          grade: 8,
          chapterId: "g8-c1",
          chapterTitle: "Đa thức nhiều biến & Hằng đẳng thức đáng nhớ",
          difficulty: 3,
          type: "essay",
          prompt: "Tìm $x$ biết $x^2 - 6x + 9 = 0$.",
          userAnswerText: "Ta có (x - 3)^2 = 0 ⇒ x - 3 = 0 ⇒ x = 3",
          score: 1.5,
          maxScore: 2,
          isCorrect: true,
          feedback: "Đạt 1.5/2 điểm.",
          finalAnswerDisplay: "$x = 3$",
          solutionSteps: ["$(x - 3)^2 = 0 \\Rightarrow x = 3$."],
          timestamp: new Date(now - 2 * day).toISOString()
        }
      ]
    },
    {
      id: "seed-sub-2",
      userId,
      mode: "exam",
      examKind: "periodic_15",
      title: "Kiểm tra 15 phút — Lớp 8 (Hàm số & Thalès)",
      grade: 8,
      chapterId: "g8-c4",
      startedAt: new Date(now - day).toISOString(),
      submittedAt: new Date(now - day + 780000).toISOString(),
      durationSeconds: 780,
      score10: 5.0,
      totalPoints: 2,
      maxPoints: 4,
      correctCount: 2,
      totalQuestions: 4,
      xpEarned: 85,
      attempts: [
        {
          questionId: "q-g8c3-1",
          grade: 8,
          chapterId: "g8-c3",
          chapterTitle: "Hàm số bậc nhất & Phương trình bậc nhất",
          difficulty: 1,
          type: "mcq",
          prompt: "Hệ số góc của đường thẳng $y = 3x - 5$ là:",
          selectedOptionIndex: 1,
          score: 1,
          maxScore: 1,
          isCorrect: true,
          feedback: "Chính xác!",
          finalAnswerDisplay: "$3$",
          solutionSteps: ["Hệ số góc $a = 3$."],
          timestamp: new Date(now - day).toISOString()
        },
        {
          questionId: "q-g8c4-3",
          grade: 8,
          chapterId: "g8-c4",
          chapterTitle: "Tứ giác & Định lý Thalès",
          difficulty: 2,
          type: "mcq",
          prompt: "Cho $\\triangle ABC$ có $MN // BC$. Biết $AM = 3, MB = 6, AN = 4$. Độ dài $NC$ là:",
          selectedOptionIndex: 0,
          score: 0,
          maxScore: 1,
          isCorrect: false,
          feedback: "Chưa đúng. Đáp án chính xác là $8$.",
          finalAnswerDisplay: "$8$",
          solutionSteps: ["Theo Thalès: $\\frac{3}{6} = \\frac{4}{NC} \\Rightarrow NC = 8$."],
          timestamp: new Date(now - day).toISOString()
        },
        {
          questionId: "q-g8c4-2",
          grade: 8,
          chapterId: "g8-c4",
          chapterTitle: "Tứ giác & Định lý Thalès",
          difficulty: 1,
          type: "short_answer",
          prompt: "Đường trung bình $MN$ của $\\triangle ABC$ ứng với cạnh đáy $BC = 18\\text{ cm}$ dài bao nhiêu cm?",
          userAnswerText: "9",
          score: 1,
          maxScore: 1,
          isCorrect: true,
          feedback: "Xuất sắc!",
          finalAnswerDisplay: "$9\\text{ cm}$",
          solutionSteps: ["$MN = \\frac{1}{2} BC = 9\\text{ cm}$."],
          timestamp: new Date(now - day).toISOString()
        },
        {
          questionId: "q-g8c3-3",
          grade: 8,
          chapterId: "g8-c3",
          chapterTitle: "Hàm số bậc nhất & Phương trình bậc nhất",
          difficulty: 2,
          type: "mcq",
          prompt: "Đường thẳng $y = 2x + 1$ song song với đường thẳng nào sau đây?",
          selectedOptionIndex: 0,
          score: 0,
          maxScore: 1,
          isCorrect: false,
          feedback: "Chưa đúng. Hai đường thẳng song song khi cùng hệ số góc a = 2 và b ≠ 1.",
          finalAnswerDisplay: "$y = 2x - 7$",
          solutionSteps: ["Hai đường thẳng song song khi $a = a' = 2$ và $b \\neq b'$ ($1 \\neq -7$)."],
          timestamp: new Date(now - day + 60000).toISOString()
        }
      ]
    }
  ];
}

export async function createInitialDb(): Promise<DatabaseState> {
  const { hash, salt } = await hashPassword("123456");
  const demoId = "user-demo-hocsinh";
  const demoUser: UserProfile = {
    id: demoId,
    username: "hocsinh",
    fullName: "Nguyễn Minh Anh (Tài khoản mẫu)",
    passwordHash: hash,
    passwordSalt: salt,
    grade: 8,
    dailyGoalMinutes: 30,
    avatarColor: "#4f46e5",
    createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
    lastActiveDate: todayStr(),
    streakDays: 6,
    xp: 1180,
    weeklyXp: 365,
    monthlyXp: 940,
    completedChapterIds: ["g8-c1", "g8-c3"],
    totalStudySeconds: 4200,
    badges: ["first-step", "streak-5", "algebra-star"],
    xpWeekKey: weekKey(),
    xpMonthKey: monthKey()
  };

  return {
    version: 1,
    users: [demoUser],
    submissions: buildSeedSubmissions(demoId),
    activeUserId: null,
    settings: {
      autoUpdateEnabled: true,
      aiVisionProvider: "none",
      aiVisionApiKey: "",
      soundEffects: true
    }
  };
}

/** Đưa dữ liệu đã lưu (kể cả từ bản cũ) về trạng thái dùng được hôm nay; null nếu không đọc được. */
export function reviveDatabase(raw: string): DatabaseState | null {
  let parsed: DatabaseState;
  try {
    parsed = JSON.parse(raw) as DatabaseState;
  } catch {
    return null;
  }
  if (!parsed || !Array.isArray(parsed.users) || parsed.users.length === 0) return null;
  const submissions = Array.isArray(parsed.submissions) ? parsed.submissions : [];
  return {
    ...parsed,
    submissions,
    // Người dùng thường mở lại app mà không đăng nhập lại, nên phải cập nhật ngày ở đây nữa
    users: parsed.users.map((u) => {
      const next = rolloverXp(u, submissions);
      return u.id === parsed.activeUserId ? bumpStreak(next) : next;
    })
  };
}

/** Báo lỗi khi có tệp dữ liệu nhưng không mở được, để không ghi đè lên bài học sinh đã làm. */
export async function loadDatabase(): Promise<DatabaseState> {
  const inApp = typeof window !== "undefined" && window.mathApp?.readDb;
  const raw = inApp
    ? await window.mathApp!.readDb()
    : typeof localStorage !== "undefined"
      ? localStorage.getItem(STORAGE_KEY)
      : null;
  if (raw) {
    const db = reviveDatabase(raw);
    if (db) return db;
    if (inApp) throw new Error("Không đọc được dữ liệu học đã lưu.");
    localStorage.setItem(`${STORAGE_KEY}_hong`, raw);
  }
  const initial = await createInitialDb();
  await saveDatabase(initial);
  return initial;
}

export async function saveDatabase(db: DatabaseState): Promise<void> {
  const raw = JSON.stringify(db);
  if (typeof window !== "undefined" && window.mathApp?.writeDb) {
    await window.mathApp.writeDb(raw);
    return;
  }
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(STORAGE_KEY, raw);
  }
}

export async function registerUser(
  db: DatabaseState,
  input: { fullName: string; username: string; password: string; grade: Grade; dailyGoalMinutes: number }
): Promise<{ ok: true; db: DatabaseState; user: UserProfile } | { ok: false; error: string }> {
  const cleanUser = input.username.trim().toLowerCase();
  if (cleanUser.length < 3) return { ok: false, error: "Tên đăng nhập cần ít nhất 3 ký tự." };
  if (input.password.length < 4) return { ok: false, error: "Mật khẩu cần ít nhất 4 ký tự." };
  if (db.users.some((u) => u.username.toLowerCase() === cleanUser)) {
    return { ok: false, error: "Tên đăng nhập này đã tồn tại trên máy." };
  }
  const { hash, salt } = await hashPassword(input.password);
  const colors = ["#4f46e5", "#0ea5e9", "#10b981", "#f59e0b", "#ec4899", "#8b5cf6"];
  const user: UserProfile = {
    id: `user-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    username: cleanUser,
    fullName: input.fullName.trim() || cleanUser,
    passwordHash: hash,
    passwordSalt: salt,
    grade: input.grade,
    dailyGoalMinutes: input.dailyGoalMinutes,
    avatarColor: colors[db.users.length % colors.length],
    createdAt: new Date().toISOString(),
    lastActiveDate: todayStr(),
    streakDays: 1,
    xp: 50,
    weeklyXp: 50,
    monthlyXp: 50,
    completedChapterIds: [],
    totalStudySeconds: 0,
    badges: ["first-step"],
    xpWeekKey: weekKey(),
    xpMonthKey: monthKey()
  };
  const nextDb: DatabaseState = {
    ...db,
    users: [...db.users, user],
    activeUserId: user.id
  };
  await saveDatabase(nextDb);
  return { ok: true, db: nextDb, user };
}

export async function loginUser(
  db: DatabaseState,
  username: string,
  password: string
): Promise<{ ok: true; db: DatabaseState; user: UserProfile } | { ok: false; error: string }> {
  const cleanUser = username.trim().toLowerCase();
  const user = db.users.find((u) => u.username.toLowerCase() === cleanUser);
  if (!user) return { ok: false, error: "Không tìm thấy tên đăng nhập này." };
  const valid = await verifyPassword(password, user.passwordHash, user.passwordSalt);
  if (!valid) return { ok: false, error: "Mật khẩu không chính xác." };

  const updatedUser = bumpStreak(rolloverXp(user, db.submissions));
  const nextDb: DatabaseState = {
    ...db,
    users: db.users.map((u) => (u.id === user.id ? updatedUser : u)),
    activeUserId: user.id
  };
  await saveDatabase(nextDb);
  return { ok: true, db: nextDb, user: updatedUser };
}

/** Đổi mật khẩu của một tài khoản. Phải nhập đúng mật khẩu đang dùng; dữ liệu học giữ nguyên. */
export async function changePassword(
  db: DatabaseState,
  userId: string,
  input: { current: string; next: string; confirm: string }
): Promise<{ ok: true; db: DatabaseState } | { ok: false; error: string }> {
  const user = db.users.find((u) => u.id === userId);
  if (!user) return { ok: false, error: "Không tìm thấy tài khoản." };
  if (!(await verifyPassword(input.current, user.passwordHash, user.passwordSalt))) {
    return { ok: false, error: "Mật khẩu đang dùng chưa đúng." };
  }
  if (input.next.length < 4) return { ok: false, error: "Mật khẩu mới cần ít nhất 4 ký tự." };
  if (input.next !== input.confirm) return { ok: false, error: "Hai lần nhập mật khẩu mới chưa giống nhau." };
  if (input.next === input.current) return { ok: false, error: "Mật khẩu mới phải khác mật khẩu đang dùng." };
  const { hash, salt } = await hashPassword(input.next);
  const nextDb: DatabaseState = {
    ...db,
    users: db.users.map((u) => (u.id === userId ? { ...u, passwordHash: hash, passwordSalt: salt } : u))
  };
  await saveDatabase(nextDb);
  return { ok: true, db: nextDb };
}
