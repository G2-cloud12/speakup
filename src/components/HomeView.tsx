import { ArrowRight, CheckCircle2, Flame, HelpCircle, Mic, Sparkles, TrendingUp, Award } from 'lucide-react';
import type { NavTab, PracticeAttempt, UserProfile } from '../types';
import { buildDailyPlan } from '../data/curriculum';

interface Props {
  profile: UserProfile;
  attempts: PracticeAttempt[];
  onNavigate: (tab: NavTab, itemId?: string) => void;
  onDismissGuide: () => void;
}

export function HomeView({ profile, attempts, onNavigate, onDismissGuide }: Props) {
  const plan = buildDailyPlan(profile.weakAreas, profile.dailyMinutes);
  const completedSet = new Set(profile.completedTodayIds);
  const nextStep = plan.find((p) => !completedSet.has(p.id)) ?? plan[0];
  const doneCount = plan.filter((p) => completedSet.has(p.id)).length;

  const recentAttempts = attempts.slice(0, 5);
  const avgWpm =
    recentAttempts.filter((a) => a.wpm > 0).length > 0
      ? Math.round(
          recentAttempts.filter((a) => a.wpm > 0).reduce((s, a) => s + a.wpm, 0) /
            recentAttempts.filter((a) => a.wpm > 0).length
        )
      : 0;

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      {/* Top Greeting + Streak */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ margin: '0 0 0.25rem', fontSize: '1.65rem' }}>
            Hi {profile.name || 'Speaker'}, ready for today&apos;s practice?
          </h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
            Focus areas: <strong>{profile.weakAreas.join(', ')}</strong> • Level:{' '}
            <strong style={{ textTransform: 'capitalize' }}>{profile.level}</strong>
          </p>
        </div>

        <div className="badge badge-coral" style={{ padding: '0.55rem 1rem', fontSize: '0.95rem' }}>
          <Flame size={18} /> {profile.streakDays}-Day Streak
        </div>
      </div>

      {/* Optional First-Use Guide */}
      {!profile.guideSeen && (
        <div className="card" style={{ background: 'var(--brand-indigo-soft)', borderColor: 'var(--brand-indigo)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
            <HelpCircle size={20} color="var(--brand-indigo)" />
            <div>
              <strong>First-time tip:</strong> Start with the &ldquo;Continue&rdquo; button below. All recordings stay on your device, and Text Mode is always available if you don&apos;t have a mic.
            </div>
          </div>
          <button type="button" className="btn btn-secondary" onClick={onDismissGuide}>
            Got it
          </button>
        </div>
      )}

      {/* Hero: Today's Practice + Continue Button */}
      <div
        className="card"
        style={{
          padding: '1.65rem',
          background: 'linear-gradient(135deg, var(--bg-surface) 0%, var(--brand-indigo-soft) 100%)',
          borderColor: 'var(--brand-indigo)',
          display: 'flex',
          flexDirection: 'column',
          gap: '1.1rem',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <span className="badge badge-indigo" style={{ marginBottom: '0.6rem' }}>
              Today&apos;s {profile.dailyMinutes}-Min Plan ({doneCount}/{plan.length} done)
            </span>
            <h2 style={{ margin: '0 0 0.35rem', fontSize: '1.4rem' }}>
              {doneCount === plan.length ? 'All daily steps complete! Great work.' : `Up next: ${nextStep.title}`}
            </h2>
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>{nextStep.subtitle}</p>
          </div>

          <button
            type="button"
            className="btn btn-primary"
            style={{ padding: '0.85rem 1.5rem', fontSize: '1rem' }}
            onClick={() => onNavigate(nextStep.tab, nextStep.itemId)}
          >
            {doneCount === plan.length ? 'Practice More' : 'Continue'} <ArrowRight size={18} />
          </button>
        </div>

        {/* Plan Checklist */}
        <div className="grid-3">
          {plan.map((step, i) => {
            const done = completedSet.has(step.id);
            return (
              <button
                key={step.id}
                type="button"
                onClick={() => onNavigate(step.tab, step.itemId)}
                className="card card-interactive"
                style={{
                  textAlign: 'left',
                  cursor: 'pointer',
                  padding: '0.9rem 1rem',
                  background: done ? 'var(--brand-emerald-soft)' : 'var(--bg-surface)',
                  borderColor: done ? 'var(--brand-emerald)' : 'var(--border-subtle)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.25rem' }}>
                  <span style={{ fontSize: '0.78rem', fontWeight: 700, color: done ? 'var(--brand-emerald)' : 'var(--text-muted)' }}>
                    STEP {i + 1} • {step.minutes} MIN
                  </span>
                  {done && <CheckCircle2 size={16} color="var(--brand-emerald)" />}
                </div>
                <div style={{ fontWeight: 700, fontSize: '0.98rem' }}>{step.title}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bento Quick Cards */}
      <div className="grid-3">
        <div className="card card-interactive" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.85rem' }}>
          <div>
            <span className="badge badge-indigo" style={{ marginBottom: '0.5rem' }}>
              <Mic size={13} /> Daily 2-Min Challenge
            </span>
            <h3 style={{ margin: '0 0 0.25rem' }}>Random Topic Sprint</h3>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Speak for 2 minutes on a fresh prompt with live WPM &amp; filler tracking.
            </p>
          </div>
          <button type="button" className="btn btn-secondary" onClick={() => onNavigate('challenge')}>
            Start Challenge <ArrowRight size={15} />
          </button>
        </div>

        <div className="card card-interactive" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.85rem' }}>
          <div>
            <span className="badge badge-emerald" style={{ marginBottom: '0.5rem' }}>
              <TrendingUp size={13} /> Measurable Stats
            </span>
            <h3 style={{ margin: '0 0 0.25rem' }}>{avgWpm ? `${avgWpm} WPM Avg` : 'No recordings yet'}</h3>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              {attempts.length} total practice attempts saved locally on your device.
            </p>
          </div>
          <button type="button" className="btn btn-secondary" onClick={() => onNavigate('progress')}>
            View Weekly Report <ArrowRight size={15} />
          </button>
        </div>

        <div className="card card-interactive" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '0.85rem' }}>
          <div>
            <span className="badge badge-violet" style={{ marginBottom: '0.5rem' }}>
              <Award size={13} /> Progression
            </span>
            <h3 style={{ margin: '0 0 0.25rem' }}>{profile.xp} XP Earned</h3>
            <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
              Unlocked tiers: {profile.unlockedLevels.join(', ')}. Keep practicing to unlock Advanced!
            </p>
          </div>
          <button type="button" className="btn btn-secondary" onClick={() => onNavigate('lessons')}>
            <Sparkles size={15} /> Browse Lessons
          </button>
        </div>
      </div>
    </div>
  );
}
