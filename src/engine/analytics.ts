import {
  ChapterMastery,
  DIFFICULTY_LABELS,
  Difficulty,
  DifficultyStat,
  Grade,
  LeaderboardEntry,
  MasteryStatus,
  StudentEvaluation,
  SubmissionRecord,
  UserProfile
} from "../types";
import { CURRICULUM_CHAPTERS } from "../data/curriculum";

export function computeLevel(xp: number): { level: number; currentLevelXp: number; nextLevelXp: number; progressPct: number } {
  const perLevel = 250;
  const level = Math.floor(xp / perLevel) + 1;
  const currentLevelXp = xp % perLevel;
  return {
    level,
    currentLevelXp,
    nextLevelXp: perLevel,
    progressPct: Math.min(100, Math.round((currentLevelXp / perLevel) * 100))
  };
}

export function evaluateStudent(
  user: UserProfile,
  allSubmissions: SubmissionRecord[],
  filterGrade?: Grade
): StudentEvaluation {
  const userSubs = allSubmissions.filter((s) => s.userId === user.id && (!filterGrade || s.grade === filterGrade));
  const allAttempts = userSubs.flatMap((s) => s.attempts);

  const totalSubmissions = userSubs.length;
  const totalExams = userSubs.filter((s) => s.mode === "exam").length;
  const totalQuestionsAnswered = allAttempts.length;
  const totalCorrect = allAttempts.filter((a) => a.isCorrect).length;
  const overallAccuracy =
    totalQuestionsAnswered > 0 ? Math.round((totalCorrect / totalQuestionsAnswered) * 100) : 0;

  const averageScore10 =
    totalSubmissions > 0
      ? Number((userSubs.reduce((acc, s) => acc + s.score10, 0) / totalSubmissions).toFixed(2))
      : 0;

  const totalStudyMinutes = Math.max(
    Math.round(user.totalStudySeconds / 60),
    Math.round(userSubs.reduce((acc, s) => acc + s.durationSeconds, 0) / 60)
  );

  // Mục tiêu ngày chỉ tính bài nộp trong hôm nay, ở mọi khối lớp
  const today = new Date().toDateString();
  const todayStudyMinutes = Math.round(
    allSubmissions
      .filter((s) => s.userId === user.id && new Date(s.submittedAt).toDateString() === today)
      .reduce((acc, s) => acc + s.durationSeconds, 0) / 60
  );

  const chaptersToEvaluate = filterGrade
    ? CURRICULUM_CHAPTERS.filter((c) => c.grade === filterGrade)
    : CURRICULUM_CHAPTERS.filter((c) => c.grade === user.grade);

  const chapterMasteries: ChapterMastery[] = chaptersToEvaluate.map((ch) => {
    const chAttempts = allAttempts.filter((a) => a.chapterId === ch.id);
    const attemptsCount = chAttempts.length;
    const correctCount = chAttempts.filter((a) => a.isCorrect).length;
    const accuracy = attemptsCount > 0 ? Math.round((correctCount / attemptsCount) * 100) : 0;
    const totalPts = chAttempts.reduce((acc, a) => acc + a.score, 0);
    const maxPts = chAttempts.reduce((acc, a) => acc + a.maxScore, 0);
    const avgScore10 = maxPts > 0 ? Number(((totalPts / maxPts) * 10).toFixed(1)) : 0;
    const lessonCompleted = user.completedChapterIds.includes(ch.id);

    let status: MasteryStatus = "not_started";
    if (attemptsCount > 0 || lessonCompleted) {
      if (attemptsCount >= 4 && accuracy >= 85) status = "mastered";
      else if (attemptsCount >= 2 && accuracy >= 65) status = "proficient";
      else status = "practicing";
    }

    return {
      chapterId: ch.id,
      chapterTitle: ch.title,
      grade: ch.grade,
      strand: ch.strand,
      attemptsCount,
      correctCount,
      accuracy,
      avgScore10,
      status,
      lessonCompleted
    };
  });

  const difficulties: Difficulty[] = [1, 2, 3, 4];
  const difficultyStats: DifficultyStat[] = difficulties.map((d) => {
    const list = allAttempts.filter((a) => a.difficulty === d);
    const correct = list.filter((a) => a.isCorrect).length;
    return {
      difficulty: d,
      label: DIFFICULTY_LABELS[d].short,
      attempts: list.length,
      correct,
      accuracy: list.length > 0 ? Math.round((correct / list.length) * 100) : 0
    };
  });

  const attemptedChapters = chapterMasteries.filter((c) => c.attemptsCount > 0);
  const strengths = attemptedChapters
    .filter((c) => c.accuracy >= 75)
    .sort((a, b) => b.accuracy - a.accuracy)
    .slice(0, 3)
    .map((c) => ({
      chapterId: c.chapterId,
      title: c.chapterTitle,
      accuracy: c.accuracy,
      note: `Nắm chắc kiến thức (${c.correctCount}/${c.attemptsCount} câu đúng, TB ${c.avgScore10}/10).`
    }));

  const weaknesses = attemptedChapters
    .filter((c) => c.accuracy < 75)
    .sort((a, b) => a.accuracy - b.accuracy)
    .slice(0, 3)
    .map((c) => ({
      chapterId: c.chapterId,
      title: c.chapterTitle,
      accuracy: c.accuracy,
      note: `Tỷ lệ đúng mới đạt ${c.accuracy}% (${c.correctCount}/${c.attemptsCount} câu). Cần ôn lý thuyết và luyện thêm mức Thông hiểu.`
    }));

  const notStarted = chapterMasteries.find((c) => c.status === "not_started");
  const recommendedChapterId = weaknesses[0]?.chapterId || notStarted?.chapterId || chapterMasteries[0]?.chapterId || null;

  let overallComment = "";
  if (totalQuestionsAnswered === 0) {
    overallComment = `Chào ${user.fullName}! Bạn chưa hoàn thành bài luyện tập nào ở Lớp ${filterGrade || user.grade}. Hãy bắt đầu bằng 1 bài học ngắn hoặc bài kiểm tra 15 phút để hệ thống phân tích năng lực.`;
  } else if (overallAccuracy >= 85) {
    overallComment = `Phong độ rất ấn tượng! ${user.fullName} đạt tỷ lệ chính xác ${overallAccuracy}% (điểm TB ${averageScore10}/10) trên ${totalQuestionsAnswered} câu hỏi. Hãy thử thách thêm các bài Vận dụng cao và Tự luận viết tay để bứt phá điểm 9–10.`;
  } else if (overallAccuracy >= 65) {
    overallComment = `Nền tảng khá tốt với tỷ lệ đúng ${overallAccuracy}% (điểm TB ${averageScore10}/10). ${weaknesses.length > 0 ? `Nên ưu tiên củng cố chương "${weaknesses[0].title}" để nâng điểm nhanh nhất.` : "Hãy duy trì đều đặn mỗi ngày và làm thêm đề kiểm tra 45 phút."}`;
  } else {
    overallComment = `Cần củng cố lại kiến thức nền (tỷ lệ đúng hiện tại ${overallAccuracy}%). Đừng lo lắng — hãy xem lại phần Lý thuyết tóm tắt + Ví dụ mẫu và làm lại các câu mức Nhận biết & Thông hiểu${weaknesses.length > 0 ? ` ở chương "${weaknesses[0].title}"` : ""}.`;
  }

  return {
    totalSubmissions,
    totalExams,
    totalQuestionsAnswered,
    totalCorrect,
    overallAccuracy,
    averageScore10,
    totalStudyMinutes,
    todayStudyMinutes,
    chapterMasteries,
    difficultyStats,
    strengths,
    weaknesses,
    overallComment,
    recommendedChapterId
  };
}

interface SeedPeer {
  id: string;
  fullName: string;
  username: string;
  grade: Grade;
  avatarColor: string;
  xp: number;
  weeklyXp: number;
  monthlyXp: number;
  streakDays: number;
  avgScore10: number;
}

const COMMUNITY_PEERS: SeedPeer[] = [
  { id: "peer-1", fullName: "Nguyễn Minh Khôi", username: "minhkhoi_9a", grade: 9, avatarColor: "#4f46e5", xp: 2480, weeklyXp: 640, monthlyXp: 1920, streakDays: 19, avgScore10: 9.4 },
  { id: "peer-2", fullName: "Trần Bảo Ngọc", username: "baongoc_8b", grade: 8, avatarColor: "#0ea5e9", xp: 2150, weeklyXp: 580, monthlyXp: 1680, streakDays: 15, avgScore10: 9.1 },
  { id: "peer-3", fullName: "Lê Hoàng Nam", username: "hoangnam_9c", grade: 9, avatarColor: "#10b981", xp: 1890, weeklyXp: 490, monthlyXp: 1410, streakDays: 12, avgScore10: 8.8 },
  { id: "peer-4", fullName: "Phạm Gia Hân", username: "giahan_7a", grade: 7, avatarColor: "#f59e0b", xp: 1640, weeklyXp: 430, monthlyXp: 1250, streakDays: 11, avgScore10: 8.7 },
  { id: "peer-5", fullName: "Võ Đức Anh", username: "ducanh_6a", grade: 6, avatarColor: "#ec4899", xp: 1420, weeklyXp: 390, monthlyXp: 1090, streakDays: 9, avgScore10: 8.5 },
  { id: "peer-6", fullName: "Đặng Thảo Vy", username: "thaovy_8a", grade: 8, avatarColor: "#8b5cf6", xp: 1260, weeklyXp: 340, monthlyXp: 960, streakDays: 8, avgScore10: 8.4 },
  { id: "peer-7", fullName: "Bùi Tuấn Kiệt", username: "tuankiet_7b", grade: 7, avatarColor: "#14b8a6", xp: 980, weeklyXp: 280, monthlyXp: 750, streakDays: 6, avgScore10: 8.1 },
  { id: "peer-8", fullName: "Huỳnh Khánh Linh", username: "khanhlinh_6b", grade: 6, avatarColor: "#f97316", xp: 790, weeklyXp: 220, monthlyXp: 610, streakDays: 5, avgScore10: 7.9 },
  { id: "peer-9", fullName: "Ngô Quang Minh", username: "quangminh_9b", grade: 9, avatarColor: "#6366f1", xp: 640, weeklyXp: 190, monthlyXp: 510, streakDays: 4, avgScore10: 7.6 },
  { id: "peer-10", fullName: "Đỗ Hải Yến", username: "haiyen_8c", grade: 8, avatarColor: "#ef4444", xp: 520, weeklyXp: 150, monthlyXp: 420, streakDays: 3, avgScore10: 7.4 }
];

export function buildLeaderboard(
  users: UserProfile[],
  submissions: SubmissionRecord[],
  currentUserId: string,
  period: "week" | "month" | "all",
  gradeFilter: Grade | "all"
): LeaderboardEntry[] {
  const localEntries: Omit<LeaderboardEntry, "rank">[] = users.map((u) => {
    const subs = submissions.filter((s) => s.userId === u.id);
    const avg = subs.length > 0 ? Number((subs.reduce((a, b) => a + b.score10, 0) / subs.length).toFixed(1)) : 0;
    return {
      id: u.id,
      fullName: u.fullName,
      username: u.username,
      grade: u.grade,
      avatarColor: u.avatarColor,
      xp: u.xp,
      weeklyXp: u.weeklyXp,
      monthlyXp: u.monthlyXp,
      level: computeLevel(u.xp).level,
      streakDays: u.streakDays,
      avgScore10: avg,
      isCurrentUser: u.id === currentUserId,
      isLocalAccount: true
    };
  });

  const peerEntries: Omit<LeaderboardEntry, "rank">[] = COMMUNITY_PEERS.map((p) => ({
    ...p,
    level: computeLevel(p.xp).level,
    isCurrentUser: false,
    isLocalAccount: false
  }));

  const combined = [...localEntries, ...peerEntries].filter(
    (e) => gradeFilter === "all" || e.grade === gradeFilter
  );

  const metric = (e: Omit<LeaderboardEntry, "rank">) =>
    period === "week" ? e.weeklyXp : period === "month" ? e.monthlyXp : e.xp;

  combined.sort((a, b) => metric(b) - metric(a) || b.avgScore10 - a.avgScore10);

  return combined.map((entry, idx) => ({
    ...entry,
    rank: idx + 1
  }));
}
