export type Grade = 6 | 7 | 8 | 9;

export type Difficulty = 1 | 2 | 3 | 4; // 1: Nhận biết, 2: Thông hiểu, 3: Vận dụng, 4: Vận dụng cao

export type QuestionType = "mcq" | "short_answer" | "essay" | "handwriting";

export type ExamKind = "chapter_15" | "periodic_15" | "midterm_45" | "final_60";

export type MasteryStatus = "not_started" | "practicing" | "proficient" | "mastered";

export type HintTier = 0 | 1 | 2 | 3;

export interface ProgressiveHint {
  tier: 1 | 2 | 3;
  title: string;
  badge: string;
  xpRetainPct: number;
  content: string;
}

export type MistakeStatus = "active" | "resolved";
export type MistakePriority = "high" | "normal";

export interface MistakeItem {
  questionId: string;
  grade: Grade;
  chapterId: string;
  chapterTitle: string;
  difficulty: Difficulty;
  type: QuestionType;
  prompt: string;
  finalAnswerDisplay: string;
  solutionSteps: string[];
  wrongCount: number;
  correctCountAfterWrong: number;
  status: MistakeStatus;
  priority: MistakePriority;
  lastWrongAt: string;
  lastAttemptAt: string;
  lastUserAnswer?: string;
  nextReviewAt: string;
  dueNow: boolean;
  reviewIntervalDays: number;
}

export interface MistakeNotebookSummary {
  activeMistakes: MistakeItem[];
  resolvedMistakes: MistakeItem[];
  totalTracked: number;
  resolvedCount: number;
  dueNowCount: number;
  resolutionRate: number; // 0..100
  byChapter: { chapterId: string; chapterTitle: string; grade: Grade; activeCount: number }[];
}

export interface RubricCriterion {
  id: string;
  label: string;
  points: number;
  keywords?: string[];
}

/** Đáp số sai hay gặp và lý do, để chỉ cho học sinh đúng chỗ sai. */
export interface CommonMistake {
  value?: number;
  option: string; // cách viết khi làm phương án trắc nghiệm
  why: string;
}

/** Hình vẽ theo đúng số liệu của một câu (từ v1.0.14). Tọa độ theo đơn vị của đề, trục y hướng lên. */
export type FigPoint = [number, number];

export interface GeoFigure {
  k: "geo";
  pts: Record<string, FigPoint>;
  polys?: string[][]; // đa giác tô nền
  segs?: (string[])[]; // [P, Q] hoặc [P, Q, nhãn]
  dashed?: (string[])[]; // [P, Q] nét đứt
  rays?: (string[])[]; // [P, Q]: tia từ P qua Q, kéo dài
  lines?: (string[])[]; // [P, Q]: đường thẳng qua P, Q, kéo dài hai phía
  angles?: (string[])[]; // [P, O, Q, nhãn]: góc POQ
  rights?: (string[])[]; // [P, O, Q]: góc vuông tại O
  ticks?: (string[])[]; // [P, Q, "1"|"2"]: vạch đánh dấu đoạn bằng nhau
  circles?: { c: string; r: number; on?: string[] }[];
  hide?: string[]; // điểm không ghi tên
  noScale?: boolean; // hình không theo tỉ lệ (chỉ minh họa vị trí)
  shade?: boolean; // tô đậm các đa giác (phần được tô của hình)
}

export interface GraphFigure {
  k: "graph";
  x: [number, number];
  y: [number, number];
  fns: { q?: number; a?: number; b?: number; label?: string }[]; // y = q·x² + a·x + b
  pts?: { x: number; y: number; label: string; guide?: boolean }[];
  sketch?: boolean; // phác đồ thị: không lưới, không ghi số trên trục (khi đọc số trên lưới sẽ lộ đáp số)
}

export interface BarsFigure {
  k: "bars";
  labels: string[];
  values: number[];
  unit?: string;
  title?: string;
}

export interface AxisFigure {
  k: "axis";
  min: number;
  max: number;
  step?: number;
  pts: { v: number; label: string }[];
}

export type QuestionFigure = GeoFigure | GraphFigure | BarsFigure | AxisFigure;

export interface Question {
  id: string;
  grade: Grade;
  chapterId: string;
  chapterTitle: string;
  difficulty: Difficulty;
  type: QuestionType;
  prompt: string; // Supports KaTeX $...$ and $$...$$
  options?: string[]; // For mcq (4 choices)
  correctOptionIndex?: number; // 0..3
  acceptedAnswers?: string[]; // For short_answer / final answer check
  expectedNumeric?: number; // For numeric/fraction equivalence
  hint?: string;
  solutionSteps: string[];
  finalAnswerDisplay: string;
  rubric?: RubricCriterion[];
  diagramId?: string;
  figure?: QuestionFigure;
  maxPoints: number;
  isGenerated?: boolean;
  commonMistakes?: CommonMistake[];
}

export interface WorkedExample {
  title: string;
  problem: string;
  steps: string[];
  answer: string;
}

export interface Chapter {
  id: string;
  grade: Grade;
  order: number;
  title: string;
  subtitle: string;
  strand: "Số & Đại số" | "Hình học & Đo lường" | "Thống kê & Xác suất";
  estimatedMinutes: number;
  summaryPoints: string[];
  keyFormulas: { name: string; latex: string; note?: string }[];
  diagramId?: string;
  workedExamples: WorkedExample[];
}

export interface QuestionAttempt {
  questionId: string;
  grade: Grade;
  chapterId: string;
  chapterTitle: string;
  difficulty: Difficulty;
  type: QuestionType;
  prompt: string;
  userAnswerText?: string;
  selectedOptionIndex?: number;
  handwritingImages?: string[]; // PNG data URLs
  checkedRubricIds?: string[];
  score: number;
  maxScore: number;
  isCorrect: boolean;
  feedback: string;
  finalAnswerDisplay: string;
  solutionSteps: string[];
  hintTierUsed?: HintTier;
  mistakeNote?: string; // Lý do sai cụ thể, nếu nhận ra được (có từ v1.0.3)
  isMistakeReview?: boolean;
  timestamp: string;
}

export interface SubmissionRecord {
  id: string;
  userId: string;
  mode: "practice" | "exam";
  examKind?: ExamKind;
  title: string;
  grade: Grade;
  chapterId?: string;
  startedAt: string;
  submittedAt: string;
  durationSeconds: number;
  score10: number; // Scaled 0..10
  totalPoints: number;
  maxPoints: number;
  correctCount: number;
  totalQuestions: number;
  xpEarned: number;
  attempts: QuestionAttempt[];
  paperExam?: import("../engine/paperExam").PaperResult;
}

export type PlacementLevel = "solid" | "good" | "review" | "gap";

export interface PlacementResult {
  chapterId: string;
  level: PlacementLevel;
}

export interface Flashcard {
  id: string;
  grade: Grade;
  chapterId: string;
  title: string;
  question: string;
  answer: string;
  example: string;
  warning: string;
}

export interface FlashcardProgress {
  remembered: boolean;
  streak: number;
  due: string; // YYYY-MM-DD
  lastReviewed: string; // YYYY-MM-DD
  [key: string]: unknown;
}

export interface UserProfile {
  id: string;
  username: string;
  fullName: string;
  passwordHash: string;
  passwordSalt: string;
  grade: Grade;
  dailyGoalMinutes: number;
  avatarColor: string;
  createdAt: string;
  lastActiveDate: string; // YYYY-MM-DD
  streakDays: number;
  xp: number;
  weeklyXp: number;
  monthlyXp: number;
  completedChapterIds: string[];
  totalStudySeconds: number;
  badges: string[];
  // Các trường dưới đây có từ v1.0.2; hồ sơ cũ không có nên luôn là tùy chọn.
  focusChapterId?: string; // Chương đang học ở lớp, dùng cho "Bài học hôm nay"
  lastDailyDate?: string; // YYYY-MM-DD, ngày gần nhất làm xong "Bài học hôm nay"
  gapChapterIds?: string[]; // Chương nền cần bù, từ bài kiểm tra đầu vào (có từ v1.0.4)
  placementDate?: string; // YYYY-MM-DD, lần kiểm tra đầu vào gần nhất
  placementResults?: PlacementResult[];
  xpWeekKey?: string; // Tuần (ngày thứ Hai) mà weeklyXp đang đếm
  // Có từ v1.0.12. Hồ sơ cũ chưa có trường này: mọi thẻ được coi là chưa học.
  flashcards?: Record<string, FlashcardProgress>;
  xpMonthKey?: string; // Tháng (YYYY-MM) mà monthlyXp đang đếm
}

export interface AppSettings {
  autoUpdateEnabled: boolean;
  aiVisionProvider: "none" | "openai" | "gemini";
  aiVisionApiKey: string;
  soundEffects: boolean;
}

export interface DatabaseState {
  version: number;
  users: UserProfile[];
  submissions: SubmissionRecord[];
  activeUserId: string | null;
  settings: AppSettings;
}

export interface ChapterMastery {
  chapterId: string;
  chapterTitle: string;
  grade: Grade;
  strand: Chapter["strand"];
  attemptsCount: number;
  correctCount: number;
  accuracy: number; // 0..100
  avgScore10: number;
  status: MasteryStatus;
  lessonCompleted: boolean;
}

export interface DifficultyStat {
  difficulty: Difficulty;
  label: string;
  attempts: number;
  correct: number;
  accuracy: number;
}

export interface StudentEvaluation {
  totalSubmissions: number;
  totalExams: number;
  totalQuestionsAnswered: number;
  totalCorrect: number;
  overallAccuracy: number;
  averageScore10: number;
  totalStudyMinutes: number;
  todayStudyMinutes: number;
  chapterMasteries: ChapterMastery[];
  difficultyStats: DifficultyStat[];
  strengths: { chapterId: string; title: string; accuracy: number; note: string }[];
  weaknesses: { chapterId: string; title: string; accuracy: number; note: string }[];
  overallComment: string;
  recommendedChapterId: string | null;
}

export interface LeaderboardEntry {
  id: string;
  fullName: string;
  username: string;
  grade: Grade;
  avatarColor: string;
  xp: number;
  weeklyXp: number;
  monthlyXp: number;
  level: number;
  streakDays: number;
  avgScore10: number;
  isCurrentUser: boolean;
  isLocalAccount: boolean;
  rank: number;
}

export interface UpdateStatus {
  status: "idle" | "checking" | "available" | "downloading" | "downloaded" | "up-to-date" | "error";
  version?: string;
  percent?: number;
  message: string;
  releaseNotes?: string;
}

export const DIFFICULTY_LABELS: Record<Difficulty, { name: string; short: string; color: string }> = {
  1: { name: "Nhận biết (Dễ)", short: "Nhận biết", color: "emerald" },
  2: { name: "Thông hiểu (Trung bình)", short: "Thông hiểu", color: "sky" },
  3: { name: "Vận dụng (Khó)", short: "Vận dụng", color: "amber" },
  4: { name: "Vận dụng cao (Rất khó)", short: "Vận dụng cao", color: "rose" }
};

export const QUESTION_TYPE_LABELS: Record<QuestionType, string> = {
  mcq: "Trắc nghiệm",
  short_answer: "Điền đáp án",
  essay: "Tự luận",
  handwriting: "Bài viết tay"
};

declare global {
  interface Window {
    mathApp?: {
      isElectron: boolean;
      readDb: () => Promise<string | null>;
      writeDb: (raw: string) => Promise<boolean>;
      hashPassword: (password: string, salt?: string) => Promise<{ hash: string; salt: string }>;
      verifyPassword: (password: string, hash: string, salt: string) => Promise<boolean>;
      saveHandwriting: (id: string, dataUrl: string) => Promise<string>;
      exportReport?: (action: "pdf" | "print", filename: string) => Promise<{ ok: boolean; canceled?: boolean; error?: string }>;
      visionStatus?: () => Promise<import("../engine/visionGrading").VisionStatus[]>;
      visionSave?: (input: import("../engine/visionGrading").VisionConfigInput) => Promise<{ ok: boolean; error?: string; status?: import("../engine/visionGrading").VisionStatus[] }>;
      visionDelete?: (provider: import("../engine/visionGrading").VisionProvider) => Promise<import("../engine/visionGrading").VisionStatus[]>;
      visionGrade?: (request: import("../engine/visionGrading").VisionRequest) => Promise<import("../engine/visionGrading").VisionResponse>;
      getVersion: () => Promise<string>;
      checkForUpdates: () => Promise<{ ok: boolean; error?: string; mode?: string }>;
      installUpdateNow: () => Promise<void>;
      onUpdateStatus: (callback: (payload: Record<string, unknown>) => void) => () => void;
    };
  }
}
