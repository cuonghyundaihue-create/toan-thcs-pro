import React, { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  BookMarked,
  BookOpen,
  CalendarCheck,
  ClipboardCheck,
  Compass,
  FileText,
  Dumbbell,
  Flame,
  GraduationCap,
  LayoutDashboard,
  Library,
  LogOut,
  Settings,
  Trophy
} from "lucide-react";
import { DatabaseState, Grade, SubmissionRecord, UpdateStatus, UserProfile } from "./types";
import { bumpStreak, changePassword, loadDatabase,
  loginUser, registerUser, rolloverXp, saveDatabase, todayStr } from "./services/storage";
import { computeLevel, evaluateStudent } from "./engine/analytics";
import { buildMistakeNotebook } from "./engine/mistakes";
import { gapChapters } from "./engine/placement";
import { rateCard } from "./engine/flashcards";
import { AuthPage } from "./pages/AuthPage";
import { DashboardPage } from "./pages/DashboardPage";
import { DailyPage } from "./pages/DailyPage";
import { CurriculumPage } from "./pages/CurriculumPage";
import { PracticePage } from "./pages/PracticePage";
import { MistakeNotebookPage } from "./pages/MistakeNotebookPage";
import { ExamPage } from "./pages/ExamPage";
import { EvaluationPage } from "./pages/EvaluationPage";
import { LeaderboardPage } from "./pages/LeaderboardPage";
import { SettingsPage } from "./pages/SettingsPage";
import { MathLabPage } from "./pages/MathLabPage";
import { ParentReportPage } from "./pages/ParentReportPage";
import { ExamLibraryPage } from "./pages/ExamLibraryPage";
import { UpdateBanner } from "./components/UpdateBanner";

type NavTab = "dashboard" | "daily" | "curriculum" | "practice" | "mistakes" | "exam" | "evaluation" | "leaderboard" | "settings" | "lab" | "report" | "library";

export const App: React.FC = () => {
  const [db, setDb] = useState<DatabaseState | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [tab, setTab] = useState<NavTab>("dashboard");
  const [navPayload, setNavPayload] = useState<{ grade?: Grade; chapterId?: string; drilldown?: string; flashcards?: boolean }>({});
  const [appVersion, setAppVersion] = useState("1.0.12");
  const [updateStatus, setUpdateStatus] = useState<UpdateStatus>({
    status: "idle",
    message: "Sẵn sàng kiểm tra tự động khi mở ứng dụng."
  });
  const [bannerDismissed, setBannerDismissed] = useState(false);

  const load = () => {
    setLoadFailed(false);
    loadDatabase()
      .then(setDb)
      .catch(() => setLoadFailed(true));
  };

  useEffect(() => {
    load();
    if (window.mathApp?.getVersion) {
      window.mathApp.getVersion().then(setAppVersion).catch(() => {});
    }
    if (window.mathApp?.onUpdateStatus) {
      const unsub = window.mathApp.onUpdateStatus((payload) => {
        setUpdateStatus(payload as unknown as UpdateStatus);
        setBannerDismissed(false);
      });
      return unsub;
    }
  }, []);

  const currentUser = useMemo(() => {
    if (!db || !db.activeUserId) return null;
    return db.users.find((u) => u.id === db.activeUserId) || null;
  }, [db]);

  const evaluation = useMemo(() => {
    if (!db || !currentUser) return null;
    return evaluateStudent(currentUser, db.submissions, currentUser.grade);
  }, [db, currentUser]);

  const mistakeNotebook = useMemo(() => {
    if (!db || !currentUser) return null;
    return buildMistakeNotebook(currentUser.id, db.submissions);
  }, [db, currentUser]);

  if (loadFailed) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-50 px-6 text-center text-slate-700">
        <p className="text-lg font-bold">Chưa mở được dữ liệu học</p>
        <p className="max-w-md text-sm">
          Bài đã làm vẫn còn trên máy và không bị thay đổi. Có thể tệp đang được chương trình khác sử dụng. Hãy đợi vài
          giây rồi thử lại.
        </p>
        <button onClick={load} className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-indigo-700">
          Thử lại
        </button>
      </div>
    );
  }

  if (!db) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-slate-600 font-semibold">
        Đang khởi động Toán THCS Pro...
      </div>
    );
  }

  const handleLogin = async (username: string, password: string): Promise<string | null> => {
    const res = await loginUser(db, username, password);
    if (!res.ok) return res.error;
    setDb(res.db);
    setTab("dashboard");
    return null;
  };

  const handleRegister = async (data: {
    fullName: string;
    username: string;
    password: string;
    grade: Grade;
    dailyGoalMinutes: number;
  }): Promise<string | null> => {
    const res = await registerUser(db, data);
    if (!res.ok) return res.error;
    setDb(res.db);
    setTab("dashboard");
    return null;
  };

  const handleLogout = async () => {
    const next = { ...db, activeUserId: null };
    setDb(next);
    await saveDatabase(next);
  };

  if (!currentUser || !evaluation || !mistakeNotebook) {
    return <AuthPage onLogin={handleLogin} onRegister={handleRegister} />;
  }

  const navigate = (nextTab: string, payload?: { grade?: Grade; chapterId?: string; drilldown?: string; flashcards?: boolean }) => {
    setNavPayload(payload || {});
    setTab(nextTab as NavTab);
  };

  const handleCompleteLesson = async (chapterId: string) => {
    if (currentUser.completedChapterIds.includes(chapterId)) return;
    const updatedUsers = db.users.map((u) => {
      if (u.id !== currentUser.id) return u;
      const cur = bumpStreak(rolloverXp(u, db.submissions));
      return {
        ...cur,
        completedChapterIds: [...cur.completedChapterIds, chapterId],
        xp: cur.xp + 30,
        weeklyXp: cur.weeklyXp + 30,
        monthlyXp: cur.monthlyXp + 30
      };
    });
    const next = { ...db, users: updatedUsers };
    setDb(next);
    await saveDatabase(next);
  };

  const handleRecordSubmission = async (sub: SubmissionRecord) => {
    const hasHandwriting = Boolean(sub.paperExam?.images.length) || sub.attempts.some((a) => a.handwritingImages && a.handwritingImages.length > 0);
    // Bài tự luận được tự đối chiếu sau khi nộp: cùng mã thì thay bản cũ và chỉ cộng phần chênh lệch
    const prev = db.submissions.find((s) => s.id === sub.id);
    const nextSubs = prev ? db.submissions.map((s) => (s.id === sub.id ? sub : s)) : [sub, ...db.submissions];
    const gainedXp = sub.xpEarned - (prev?.xpEarned ?? 0);
    const userExamCount = nextSubs.filter((s) => s.userId === currentUser.id && s.mode === "exam").length;

    const updatedUsers = db.users.map((u) => {
      if (u.id !== currentUser.id) return u;
      const nextBadges = new Set(u.badges);
      if (userExamCount >= 3) nextBadges.add("exam-master");
      if (hasHandwriting) nextBadges.add("handwriting-pro");
      if (sub.attempts.some((a) => a.isMistakeReview && a.isCorrect && (a.hintTierUsed ?? 0) <= 1)) {
        nextBadges.add("mistake-crusher");
      }
      // App có thể mở qua nửa đêm, nên sang ngày / tuần mới phải tính lại trước khi cộng
      const cur = bumpStreak(rolloverXp(u, db.submissions));
      return {
        ...cur,
        xp: cur.xp + gainedXp,
        weeklyXp: cur.weeklyXp + gainedXp,
        monthlyXp: cur.monthlyXp + gainedXp,
        totalStudySeconds: cur.totalStudySeconds + sub.durationSeconds - (prev?.durationSeconds ?? 0),
        badges: Array.from(nextBadges)
      };
    });

    const next: DatabaseState = { ...db, users: updatedUsers, submissions: nextSubs };
    if (sub.paperExam) {
      // Lưu thành công mới cập nhật giao diện; nếu lỗi, học sinh vẫn giữ được ảnh để thử lại.
      await saveDatabase(next);
      setDb(next);
      return;
    }
    setDb(next);
    await saveDatabase(next);
  };

  const handleUpdateProfile = async (patch: Partial<UserProfile>) => {
    const next: DatabaseState = {
      ...db,
      users: db.users.map((u) => (u.id === currentUser.id ? { ...u, ...patch } : u))
    };
    setDb(next);
    await saveDatabase(next);
  };

  const handleRateFlashcard = async (id: string, remembered: boolean) => {
    const flashcards = rateCard(currentUser.flashcards, id, remembered);
    const next: DatabaseState = {
      ...db,
      users: db.users.map((u) => (u.id === currentUser.id ? { ...u, flashcards } : u))
    };
    await saveDatabase(next);
    setDb(next);
  };

  const handleChangePassword = async (input: { current: string; next: string; confirm: string }): Promise<string | null> => {
    const res = await changePassword(db, currentUser.id, input);
    if (!res.ok) return res.error;
    setDb(res.db);
    return null;
  };

  const handleCheckUpdates = async () => {
    if (window.mathApp?.checkForUpdates) {
      await window.mathApp.checkForUpdates();
    } else {
      setUpdateStatus({
        status: "up-to-date",
        version: appVersion,
        message: `Bạn đang dùng phiên bản mới nhất v${appVersion} (Bản xem trước web).`
      });
    }
  };

  const handleInstallUpdate = () => {
    window.mathApp?.installUpdateNow?.();
  };

  const lvl = computeLevel(currentUser.xp);

  const navItems: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }>; badge?: number }[] = [
    { id: "dashboard", label: "Tổng quan", icon: LayoutDashboard },
    { id: "daily", label: "Bài học hôm nay", icon: CalendarCheck },
    { id: "curriculum", label: "Lộ trình Lớp 6–9", icon: BookOpen },
    { id: "lab", label: "Phòng thí nghiệm", icon: Compass },
    { id: "practice", label: "Kho bài tập", icon: Dumbbell },
    { id: "mistakes", label: "Sổ tay câu sai", icon: BookMarked, badge: mistakeNotebook.activeMistakes.length },
    { id: "exam", label: "Kiểm tra & Viết tay", icon: ClipboardCheck },
    { id: "library", label: "Kho đề thi chọn lọc", icon: Library },
    { id: "evaluation", label: "Đánh giá năng lực", icon: BarChart3 },
    { id: "report", label: "Báo cáo phụ huynh", icon: FileText },
    { id: "leaderboard", label: "Bảng xếp hạng", icon: Trophy },
    { id: "settings", label: "Cài đặt", icon: Settings }
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 text-slate-900">
      {/* Sidebar */}
      <aside className="w-full md:w-60 xl:w-64 bg-white border-r border-slate-200 flex flex-col justify-between shrink-0 md:sticky top-0 md:h-screen overflow-y-auto">
        <div>
          <div className="px-5 py-3 border-b border-slate-100 flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md shadow-indigo-200">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <div className="text-base font-extrabold tracking-tight text-slate-900 leading-none whitespace-nowrap">Toán THCS Pro</div>
              <div className="text-[11px] font-bold text-indigo-600 mt-1">v{appVersion} • Lớp 6–9</div>
            </div>
          </div>

          <nav className="p-2 flex overflow-x-auto md:block gap-1 md:p-3 md:space-y-0.5">
            {navItems.map((item) => {
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.id)}
                  className={`w-auto shrink-0 md:w-full flex items-center gap-2.5 px-3 py-1.5 xl:py-2 rounded-xl text-sm font-bold transition ${
                    active
                      ? "bg-indigo-600 text-white shadow-sm shadow-indigo-200"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`}
                >
                  <item.icon className="w-4 h-4 shrink-0" />
                  <span className="flex-1 text-left whitespace-nowrap" title={item.label}>{item.label}</span>
                  {item.badge !== undefined && item.badge > 0 && (
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold ${
                        active ? "bg-white/20 text-white" : "bg-rose-100 text-rose-700"
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Profile Card */}
        <div className="p-3 border-t border-slate-100 space-y-2">
          <div className="hidden md:block rounded-2xl bg-slate-50 border border-slate-200/80 p-3">
            <div className="flex items-center gap-2.5">
              <div
                className="w-9 h-9 rounded-xl text-white font-extrabold text-sm flex items-center justify-center shrink-0"
                style={{ backgroundColor: currentUser.avatarColor }}
              >
                {currentUser.fullName.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-slate-900 truncate">{currentUser.fullName}</div>
                <div className="text-[11px] text-slate-500">
                  Lớp {currentUser.grade} • Cấp {lvl.level}
                </div>
              </div>
            </div>
            <div className="mt-2.5 flex items-center justify-between text-[11px] font-bold">
              <span className="text-indigo-700">{currentUser.xp} XP</span>
              <span className="text-amber-600 inline-flex items-center gap-0.5">
                <Flame className="w-3.5 h-3.5 fill-amber-500" /> {currentUser.streakDays} ngày
              </span>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-rose-50 hover:text-rose-600 transition"
          >
            <LogOut className="w-3.5 h-3.5" /> Đăng xuất / Đổi tài khoản
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-3 sm:p-6 lg:p-8 overflow-y-auto">
        <div className="max-w-6xl mx-auto">
          {tab === "dashboard" && (
            <DashboardPage
              user={currentUser}
              evaluation={evaluation}
              activeMistakeCount={mistakeNotebook.activeMistakes.length}
              onNavigate={navigate}
            />
          )}
          {tab === "daily" && (
            <DailyPage
              key={`daily-${currentUser.id}-${currentUser.grade}`}
              user={currentUser}
              submissions={db.submissions}
              dueMistakeCount={mistakeNotebook.dueNowCount}
              onRecordSubmission={handleRecordSubmission}
              onSetFocusChapter={(focusChapterId) => handleUpdateProfile({ focusChapterId })}
              onFinish={() => handleUpdateProfile({ lastDailyDate: todayStr() })}
              onFinishPlacement={(placementResults) =>
                handleUpdateProfile({
                  placementResults,
                  gapChapterIds: gapChapters(placementResults),
                  placementDate: todayStr()
                })
              }
              onOpenMistakes={() => navigate("mistakes")}
            />
          )}
          {tab === "curriculum" && (
            <CurriculumPage
              key={`cur-${currentUser.id}-${navPayload.grade || currentUser.grade}-${navPayload.chapterId || "list"}-${navPayload.flashcards ? "cards" : ""}`}
              initialFlashcards={navPayload.flashcards}
              onRateFlashcard={handleRateFlashcard}
              user={currentUser}
              initialGrade={navPayload.grade}
              initialChapterId={navPayload.chapterId}
              onCompleteLesson={handleCompleteLesson}
              onStartPractice={(grade, chapterId) => navigate("practice", { grade, chapterId })}
              onStartChapterExam={(grade, chapterId) => navigate("exam", { grade, chapterId })}
              onOpenLab={(chapterId) => navigate("lab", { chapterId })}
            />
          )}
          {tab === "mistakes" && (
            <MistakeNotebookPage
              user={currentUser}
              submissions={db.submissions}
              notebook={mistakeNotebook}
              onRecordSubmission={handleRecordSubmission}
              onPracticeChapter={(grade, chapterId) => navigate("practice", { grade, chapterId })}
            />
          )}
          {tab === "practice" && (
            <PracticePage
              key={`prac-${navPayload.grade || currentUser.grade}-${navPayload.chapterId || "all"}`}
              user={currentUser}
              initialGrade={navPayload.grade}
              initialChapterId={navPayload.chapterId}
              onRecordSubmission={handleRecordSubmission}
            />
          )}
          {tab === "exam" && (
            <ExamPage
              key={`exam-${navPayload.grade || currentUser.grade}-${navPayload.chapterId || "any"}`}
              user={currentUser}
              submissions={db.submissions}
              initialGrade={navPayload.grade}
              initialChapterId={navPayload.chapterId}
              onRecordSubmission={handleRecordSubmission}
              onOpenLibrary={() => navigate("library")}
            />
          )}
          {tab === "library" && (
            <ExamLibraryPage
              key={"library-" + currentUser.id}
              user={currentUser}
              submissions={db.submissions}
              onRecordSubmission={handleRecordSubmission}
              onNavigate={navigate}
            />
          )}
          {tab === "evaluation" && (
            <EvaluationPage
              user={currentUser}
              evaluation={evaluation}
              submissions={db.submissions}
              initialDrilldown={navPayload.drilldown}
              onPracticeWeakness={(grade, chapterId) => navigate("practice", { grade, chapterId })}
            />
          )}
          {tab === "lab" && (
            <MathLabPage
              key={"lab-" + currentUser.id + "-" + (navPayload.chapterId || "all")}
              user={currentUser}
              initialChapterId={navPayload.chapterId}
              onPractice={(grade, chapterId) => navigate("practice", { grade, chapterId })}
              onOpenLesson={(grade, chapterId) => navigate("curriculum", { grade, chapterId })}
            />
          )}
          {tab === "report" && (
            <ParentReportPage
              key={"report-" + currentUser.id}
              user={currentUser}
              submissions={db.submissions}
              onPractice={(grade, chapterId) => navigate("practice", { grade, chapterId })}
            />
          )}
          {tab === "leaderboard" && (
            <LeaderboardPage users={db.users} submissions={db.submissions} currentUser={currentUser} />
          )}
          {tab === "settings" && (
            <SettingsPage
              user={currentUser}
              appVersion={appVersion}
              updateStatus={updateStatus}
              onUpdateProfile={handleUpdateProfile}
              onChangePassword={handleChangePassword}
              onCheckUpdates={handleCheckUpdates}
              onInstallUpdate={handleInstallUpdate}
            />
          )}
        </div>
      </main>

      {!bannerDismissed && (
        <UpdateBanner
          status={updateStatus}
          onInstallNow={handleInstallUpdate}
          onDismiss={() => setBannerDismissed(true)}
        />
      )}
    </div>
  );
};
