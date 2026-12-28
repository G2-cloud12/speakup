import { useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Gamepad2,
  Home,
  MessageSquare,
  Mic,
  Moon,
  Settings,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import type { AppSettings, NavTab, PracticeAttempt, SpeakUpExport, UserProfile } from './types';
import {
  computeUnlockedLevels,
  defaultProfile,
  defaultSettings,
  loadAttempts,
  loadCompletedLessons,
  loadProfile,
  loadSettings,
  recordPracticeProgress,
  saveAttempts,
  saveCompletedLessons,
  saveProfile,
  saveSettings,
} from './utils/storage';
import { Onboarding } from './components/Onboarding';
import { HomeView } from './components/HomeView';
import { DailyChallengeView } from './components/DailyChallengeView';
import { DrillsView } from './components/DrillsView';
import { RoleplaysView } from './components/RoleplaysView';
import { GamesView } from './components/GamesView';
import { LessonsView } from './components/LessonsView';
import { ProgressView } from './components/ProgressView';
import { SettingsView } from './components/SettingsView';

const NAV_ITEMS: { id: NavTab; label: string; icon: typeof Home }[] = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'challenge', label: '2-Min Challenge', icon: Mic },
  { id: 'drills', label: 'Drills', icon: SlidersHorizontal },
  { id: 'roleplays', label: 'Roleplays', icon: MessageSquare },
  { id: 'games', label: 'Games', icon: Gamepad2 },
  { id: 'lessons', label: 'Lessons', icon: BookOpen },
  { id: 'progress', label: 'Progress', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function App() {
  const [profile, setProfile] = useState<UserProfile>(() => loadProfile());
  const [attempts, setAttempts] = useState<PracticeAttempt[]>(() => loadAttempts());
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [completedLessons, setCompletedLessons] = useState<string[]>(() => loadCompletedLessons());
  const [tab, setTab] = useState<NavTab>('home');
  const [selectedDrillId, setSelectedDrillId] = useState<string | undefined>(undefined);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', settings.theme);
    document.documentElement.setAttribute('data-text-size', settings.textSize);
    saveSettings(settings);
  }, [settings]);

  const toggleTheme = () => {
    setSettings((prev) => ({ ...prev, theme: prev.theme === 'light' ? 'dark' : 'light' }));
  };

  const handleNavigate = (nextTab: NavTab, itemId?: string) => {
    setTab(nextTab);
    if (nextTab === 'drills' && itemId) setSelectedDrillId(itemId);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleAttemptComplete = (attempt: PracticeAttempt) => {
    const nextAttempts = [attempt, ...attempts];
    setAttempts(nextAttempts);
    saveAttempts(nextAttempts);

    const xpEarned = attempt.kind === 'daily-challenge' ? 35 : 25;
    const updatedProfile = recordPracticeProgress(profile, attempt.activityId, xpEarned);
    setProfile(updatedProfile);
  };

  const handleToggleLesson = (lessonId: string) => {
    const exists = completedLessons.includes(lessonId);
    const next = exists ? completedLessons.filter((id) => id !== lessonId) : [...completedLessons, lessonId];
    setCompletedLessons(next);
    saveCompletedLessons(next);

    if (!exists) {
      const nextXp = profile.xp + 20;
      const updated: UserProfile = {
        ...profile,
        xp: nextXp,
        unlockedLevels: computeUnlockedLevels(nextXp, profile.level),
      };
      setProfile(updated);
      saveProfile(updated);
    }
  };

  if (!profile.onboarded) {
    return (
      <Onboarding
        initialProfile={profile}
        settings={settings}
        onAskMicConsent={() => setSettings((s) => ({ ...s, micConsentAsked: true }))}
        onFinish={(nextProfile, testAttempt) => {
          saveProfile(nextProfile);
          setProfile(nextProfile);
          if (testAttempt) {
            const nextAttempts = [testAttempt, ...attempts];
            setAttempts(nextAttempts);
            saveAttempts(nextAttempts);
          }
        }}
      />
    );
  }

  return (
    <div className="app-shell">
      {/* Desktop Sidebar */}
      <aside className="sidebar" aria-label="Primary Navigation">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 0.4rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                background: 'var(--brand-indigo)',
                color: '#fff',
                display: 'grid',
                placeItems: 'center',
                fontWeight: 800,
              }}
            >
              S
            </div>
            <span style={{ fontWeight: 800, fontSize: '1.2rem' }}>SpeakUp</span>
          </div>

          <button
            type="button"
            className="btn btn-ghost"
            style={{ padding: '0.45rem' }}
            onClick={toggleTheme}
            aria-label={`Switch to ${settings.theme === 'light' ? 'dark' : 'light'} mode`}
            title={`Switch to ${settings.theme === 'light' ? 'dark' : 'light'} mode`}
          >
            {settings.theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', flex: 1 }}>
          {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleNavigate(id)}
                aria-current={active ? 'page' : undefined}
                className="btn"
                style={{
                  justifyContent: 'flex-start',
                  background: active ? 'var(--brand-indigo-soft)' : 'transparent',
                  color: active ? 'var(--brand-indigo)' : 'var(--text-secondary)',
                  fontWeight: active ? 700 : 500,
                  padding: '0.65rem 0.85rem',
                }}
              >
                <Icon size={18} /> {label}
              </button>
            );
          })}
        </nav>

        <div style={{ padding: '0.75rem', borderRadius: 'var(--radius-sm)', background: 'var(--bg-canvas)', fontSize: '0.82rem', color: 'var(--text-muted)' }}>
          <strong style={{ color: 'var(--text-primary)' }}>Local-First Privacy</strong>
          <div>Recordings stay in your browser&apos;s IndexedDB.</div>
        </div>
      </aside>

      {/* Mobile Top Header */}
      <div>
        <header className="mobile-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <div style={{ width: 28, height: 28, borderRadius: 8, background: 'var(--brand-indigo)', color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 800, fontSize: '0.9rem' }}>
              S
            </div>
            <span style={{ fontWeight: 800, fontSize: '1.1rem' }}>SpeakUp</span>
          </div>
          <div style={{ display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ padding: '0.4rem' }}
              onClick={toggleTheme}
              aria-label="Toggle theme"
            >
              {settings.theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ padding: '0.4rem' }}
              onClick={() => handleNavigate('settings')}
              aria-label="Open Settings"
            >
              <Settings size={18} />
            </button>
          </div>
        </header>

        <main className="main-area">
          {tab === 'home' && (
            <HomeView
              profile={profile}
              attempts={attempts}
              onNavigate={handleNavigate}
              onDismissGuide={() => {
                const next = { ...profile, guideSeen: true };
                setProfile(next);
                saveProfile(next);
              }}
            />
          )}

          {tab === 'challenge' && (
            <DailyChallengeView
              settings={settings}
              attempts={attempts}
              onAskMicConsent={() => setSettings((s) => ({ ...s, micConsentAsked: true }))}
              onComplete={handleAttemptComplete}
            />
          )}

          {tab === 'drills' && (
            <DrillsView
              settings={settings}
              unlockedLevels={profile.unlockedLevels}
              initialDrillId={selectedDrillId}
              onAskMicConsent={() => setSettings((s) => ({ ...s, micConsentAsked: true }))}
              onAskCameraConsent={() => setSettings((s) => ({ ...s, cameraConsentAsked: true }))}
              onComplete={handleAttemptComplete}
            />
          )}

          {tab === 'roleplays' && (
            <RoleplaysView
              settings={settings}
              unlockedLevels={profile.unlockedLevels}
              onAskMicConsent={() => setSettings((s) => ({ ...s, micConsentAsked: true }))}
              onComplete={handleAttemptComplete}
            />
          )}

          {tab === 'games' && (
            <GamesView
              settings={settings}
              unlockedLevels={profile.unlockedLevels}
              onAskMicConsent={() => setSettings((s) => ({ ...s, micConsentAsked: true }))}
              onComplete={handleAttemptComplete}
            />
          )}

          {tab === 'lessons' && (
            <LessonsView
              unlockedLevels={profile.unlockedLevels}
              completedLessonIds={completedLessons}
              xp={profile.xp}
              onToggleLesson={handleToggleLesson}
            />
          )}

          {tab === 'progress' && <ProgressView profile={profile} attempts={attempts} />}

          {tab === 'settings' && (
            <SettingsView
              settings={settings}
              onUpdateSettings={setSettings}
              onImported={(data: SpeakUpExport) => {
                setProfile(data.profile);
                setAttempts(data.attempts);
                setCompletedLessons(data.completedLessonIds);
              }}
              onWiped={() => {
                setProfile(defaultProfile);
                setAttempts([]);
                setCompletedLessons([]);
                setSettings(defaultSettings);
                setTab('home');
              }}
            />
          )}
        </main>

        {/* Mobile Bottom Nav */}
        <nav className="mobile-nav" aria-label="Mobile Navigation">
          {NAV_ITEMS.slice(0, 7).map(({ id, label, icon: Icon }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => handleNavigate(id)}
                className="btn btn-ghost"
                style={{
                  flexDirection: 'column',
                  gap: '0.15rem',
                  padding: '0.35rem 0.35rem',
                  fontSize: '0.68rem',
                  color: active ? 'var(--brand-indigo)' : 'var(--text-muted)',
                }}
              >
                <Icon size={17} />
                <span>{label.split(' ')[0]}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </div>
  );
}

export default App;
