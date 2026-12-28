export type Level = 'beginner' | 'intermediate' | 'advanced';
export type Goal = 'confidence' | 'interviews' | 'clarity' | 'everyday' | 'leadership';
export type WeakArea = 'fillers' | 'pacing' | 'structure' | 'confidence' | 'listening';
export type ThemeMode = 'light' | 'dark';
export type TextSize = 'sm' | 'md' | 'lg';
export type NavTab = 'home' | 'challenge' | 'drills' | 'roleplays' | 'games' | 'lessons' | 'progress' | 'settings';

export interface UserProfile {
  onboarded: boolean;
  guideSeen: boolean;
  name: string;
  goal: Goal;
  level: Level;
  dailyMinutes: 5 | 10 | 15 | 20;
  weakAreas: WeakArea[];
  xp: number;
  streakDays: number;
  lastPracticeDate: string | null; // YYYY-MM-DD
  completedTodayIds: string[];
  completedTodayDate: string | null;
  unlockedLevels: Level[];
  createdAt: string;
}

export interface PracticeAttempt {
  id: string;
  date: string; // ISO
  dayKey: string; // YYYY-MM-DD
  kind: 'onboarding-test' | 'daily-challenge' | 'drill' | 'roleplay' | 'game';
  activityId: string;
  title: string;
  prompt: string;
  durationSec: number;
  wordCount: number;
  wpm: number;
  fillerCount: number;
  fillersFound: Record<string, number>;
  transcript: string;
  inputMode: 'voice' | 'text';
  hasAudio: boolean;
  doneWell: string;
  toFix: string;
  selfChecks?: Record<string, boolean>;
}

export interface AppSettings {
  theme: ThemeMode;
  textSize: TextSize;
  aiApiKey: string;
  aiModel: string;
  aiProvider: 'openai' | 'gemini';
  micConsentAsked: boolean;
  cameraConsentAsked: boolean;
}

export interface SpeakUpExport {
  version: number;
  exportedAt: string;
  profile: UserProfile;
  attempts: PracticeAttempt[];
  completedLessonIds: string[];
}
