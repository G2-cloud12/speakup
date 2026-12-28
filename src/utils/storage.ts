import type { AppSettings, Level, PracticeAttempt, SpeakUpExport, UserProfile } from '../types';
import { deleteAllRecordings } from './indexedDb';

const KEYS = {
  profile: 'speakup_profile_v1',
  attempts: 'speakup_attempts_v1',
  settings: 'speakup_settings_v1',
  lessons: 'speakup_lessons_v1',
};

export function todayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function yesterdayKey(): string {
  const d = new Date(Date.now() - 86400000);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export const defaultProfile: UserProfile = {
  onboarded: false,
  guideSeen: false,
  name: '',
  goal: 'confidence',
  level: 'beginner',
  dailyMinutes: 10,
  weakAreas: ['fillers', 'structure'],
  xp: 0,
  streakDays: 0,
  lastPracticeDate: null,
  completedTodayIds: [],
  completedTodayDate: null,
  unlockedLevels: ['beginner'],
  createdAt: new Date().toISOString(),
};

export const defaultSettings: AppSettings = {
  theme: 'light',
  textSize: 'md',
  aiApiKey: '',
  aiModel: 'gpt-4o-mini',
  aiProvider: 'openai',
  micConsentAsked: false,
  cameraConsentAsked: false,
};

export function loadProfile(): UserProfile {
  try {
    const raw = localStorage.getItem(KEYS.profile);
    if (!raw) return defaultProfile;
    const parsed = { ...defaultProfile, ...JSON.parse(raw) } as UserProfile;
    // Reset daily completed list if new day
    const today = todayKey();
    if (parsed.completedTodayDate !== today) {
      parsed.completedTodayIds = [];
      parsed.completedTodayDate = today;
    }
    return parsed;
  } catch {
    return defaultProfile;
  }
}

export function saveProfile(profile: UserProfile): void {
  localStorage.setItem(KEYS.profile, JSON.stringify(profile));
}

export function loadAttempts(): PracticeAttempt[] {
  try {
    const raw = localStorage.getItem(KEYS.attempts);
    return raw ? (JSON.parse(raw) as PracticeAttempt[]) : [];
  } catch {
    return [];
  }
}

export function saveAttempts(attempts: PracticeAttempt[]): void {
  localStorage.setItem(KEYS.attempts, JSON.stringify(attempts));
}

export function loadSettings(): AppSettings {
  try {
    const raw = localStorage.getItem(KEYS.settings);
    if (!raw) {
      const prefersDark =
        typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-color-scheme: dark)').matches;
      return { ...defaultSettings, theme: prefersDark ? 'dark' : 'light' };
    }
    return { ...defaultSettings, ...JSON.parse(raw) };
  } catch {
    return defaultSettings;
  }
}

export function saveSettings(settings: AppSettings): void {
  localStorage.setItem(KEYS.settings, JSON.stringify(settings));
}

export function loadCompletedLessons(): string[] {
  try {
    const raw = localStorage.getItem(KEYS.lessons);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

export function saveCompletedLessons(ids: string[]): void {
  localStorage.setItem(KEYS.lessons, JSON.stringify(ids));
}

export function computeUnlockedLevels(xp: number, initialLevel: Level): Level[] {
  const levels = new Set<Level>(['beginner']);
  if (initialLevel === 'intermediate' || xp >= 120) levels.add('intermediate');
  if (initialLevel === 'advanced' || xp >= 300) levels.add('advanced');
  if (initialLevel === 'advanced') levels.add('intermediate');
  return Array.from(levels);
}

export function recordPracticeProgress(
  profile: UserProfile,
  activityId: string,
  xpEarned: number
): UserProfile {
  const today = todayKey();
  const yest = yesterdayKey();

  let streakDays = profile.streakDays;
  if (profile.lastPracticeDate === today) {
    // already counted today
  } else if (profile.lastPracticeDate === yest) {
    streakDays += 1;
  } else {
    streakDays = 1;
  }

  const completedTodayIds =
    profile.completedTodayDate === today
      ? Array.from(new Set([...profile.completedTodayIds, activityId]))
      : [activityId];

  const newXp = profile.xp + xpEarned;
  const unlockedLevels = computeUnlockedLevels(newXp, profile.level);

  const updated: UserProfile = {
    ...profile,
    xp: newXp,
    streakDays,
    lastPracticeDate: today,
    completedTodayIds,
    completedTodayDate: today,
    unlockedLevels,
  };
  saveProfile(updated);
  return updated;
}

export function exportAllData(): SpeakUpExport {
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    profile: loadProfile(),
    attempts: loadAttempts(),
    completedLessonIds: loadCompletedLessons(),
  };
}

export function importAllData(jsonText: string): { ok: true; data: SpeakUpExport } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(jsonText) as Partial<SpeakUpExport>;
    if (!parsed || typeof parsed !== 'object' || !parsed.profile || !Array.isArray(parsed.attempts)) {
      return { ok: false, error: 'Invalid SpeakUp backup file format.' };
    }
    const mergedProfile = { ...defaultProfile, ...parsed.profile };
    saveProfile(mergedProfile);
    saveAttempts(parsed.attempts);
    saveCompletedLessons(Array.isArray(parsed.completedLessonIds) ? parsed.completedLessonIds : []);
    return {
      ok: true,
      data: {
        version: 1,
        exportedAt: parsed.exportedAt ?? new Date().toISOString(),
        profile: mergedProfile,
        attempts: parsed.attempts,
        completedLessonIds: Array.isArray(parsed.completedLessonIds) ? parsed.completedLessonIds : [],
      },
    };
  } catch {
    return { ok: false, error: 'Could not parse JSON file.' };
  }
}

export async function wipeAllUserData(): Promise<void> {
  localStorage.removeItem(KEYS.profile);
  localStorage.removeItem(KEYS.attempts);
  localStorage.removeItem(KEYS.settings);
  localStorage.removeItem(KEYS.lessons);
  await deleteAllRecordings();
}
