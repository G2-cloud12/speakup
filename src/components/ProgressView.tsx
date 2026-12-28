import { BarChart3, CheckCircle2, Flame, Clock } from 'lucide-react';
import type { PracticeAttempt, UserProfile } from '../types';

interface Props {
  profile: UserProfile;
  attempts: PracticeAttempt[];
}

export function ProgressView({ profile, attempts }: Props) {
  // Build last 7 days
  const days: { key: string; label: string; minutes: number; avgWpm: number; fillers: number; count: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(Date.now() - i * 86400000);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const label = d.toLocaleDateString(undefined, { weekday: 'short' });
    const dayAttempts = attempts.filter((a) => a.dayKey === key);
    const minutes = Math.round(dayAttempts.reduce((s, a) => s + a.durationSec, 0) / 60 * 10) / 10;
    const wpmList = dayAttempts.filter((a) => a.wpm > 0);
    const avgWpm = wpmList.length > 0 ? Math.round(wpmList.reduce((s, a) => s + a.wpm, 0) / wpmList.length) : 0;
    const fillers = dayAttempts.reduce((s, a) => s + a.fillerCount, 0);
    days.push({ key, label, minutes, avgWpm, fillers, count: dayAttempts.length });
  }

  const maxMin = Math.max(5, ...days.map((d) => d.minutes));
  const maxWpm = Math.max(160, ...days.map((d) => d.avgWpm));

  const totalSelfChecked = attempts.reduce((acc, a) => {
    if (!a.selfChecks) return acc;
    return acc + Object.values(a.selfChecks).filter(Boolean).length;
  }, 0);

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div>
        <h1 style={{ margin: '0 0 0.2rem', fontSize: '1.6rem' }}>Weekly Progress Report</h1>
        <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
          Honest, measurable metrics from your local recordings &amp; text sessions.
        </p>
      </div>

      <div className="grid-3">
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: 'var(--brand-coral)', fontWeight: 700 }}>
            <Flame size={18} /> Current Streak
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.25rem' }}>
            {profile.streakDays} {profile.streakDays === 1 ? 'day' : 'days'}
          </div>
        </div>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: 'var(--brand-indigo)', fontWeight: 700 }}>
            <Clock size={18} /> Weekly Practice
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.25rem' }}>
            {days.reduce((s, d) => s + d.count, 0)} sessions
          </div>
        </div>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: 'var(--brand-emerald)', fontWeight: 700 }}>
            <CheckCircle2 size={18} /> Self-Checks Completed
          </div>
          <div style={{ fontSize: '2rem', fontWeight: 800, marginTop: '0.25rem' }}>{totalSelfChecked}</div>
        </div>
      </div>

      {/* Simple Bar Charts */}
      <div className="grid-2">
        <div className="card">
          <h2 style={{ margin: '0 0 1rem', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <BarChart3 size={18} color="var(--brand-indigo)" /> Practice Minutes (Last 7 Days)
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.5rem', alignItems: 'end', height: 150 }}>
            {days.map((d) => (
              <div key={d.key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem', height: '100%', justifyContent: 'flex-end' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  {d.minutes > 0 ? `${d.minutes}m` : ''}
                </span>
                <div
                  style={{
                    width: '100%',
                    maxWidth: 32,
                    height: `${Math.max((d.minutes / maxMin) * 100, d.minutes > 0 ? 12 : 4)}%`,
                    background: d.minutes > 0 ? 'var(--brand-indigo)' : 'var(--bg-elevated)',
                    borderRadius: 6,
                    transition: 'height 0.3s ease',
                  }}
                />
                <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{d.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <h2 style={{ margin: '0 0 1rem', fontSize: '1.1rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
            <BarChart3 size={18} color="var(--brand-emerald)" /> Speaking Pace (WPM)
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '0.5rem', alignItems: 'end', height: 150 }}>
            {days.map((d) => (
              <div key={d.key} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.35rem', height: '100%', justifyContent: 'flex-end' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  {d.avgWpm > 0 ? d.avgWpm : ''}
                </span>
                <div
                  style={{
                    width: '100%',
                    maxWidth: 32,
                    height: `${Math.max((d.avgWpm / maxWpm) * 100, d.avgWpm > 0 ? 14 : 4)}%`,
                    background: d.avgWpm > 0 ? 'var(--brand-emerald)' : 'var(--bg-elevated)',
                    borderRadius: 6,
                    transition: 'height 0.3s ease',
                  }}
                />
                <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-secondary)' }}>{d.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Attempt History */}
      <div className="card">
        <h2 style={{ margin: '0 0 0.75rem', fontSize: '1.1rem' }}>Recent Practice Log</h2>
        {attempts.length === 0 ? (
          <p style={{ margin: 0, color: 'var(--text-muted)' }}>Complete a drill or speaking challenge to see your history here.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            {attempts.slice(0, 10).map((a) => (
              <div
                key={a.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                  padding: '0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-canvas)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 700 }}>{a.title}</div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                    {new Date(a.date).toLocaleString()} • {a.inputMode === 'voice' ? 'Voice' : 'Text'} • {a.durationSec}s
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                  <span className="badge badge-emerald">{a.wpm} WPM</span>
                  <span className="badge badge-amber">{a.fillerCount} fillers</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
