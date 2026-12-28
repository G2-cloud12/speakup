import { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, Compass, Flame, Mic, ShieldCheck, Sparkles } from 'lucide-react';
import type { AppSettings, Goal, Level, PracticeAttempt, UserProfile, WeakArea } from '../types';
import { GOALS } from '../data/curriculum';
import { SpeakingRecorder } from './SpeakingRecorder';

interface Props {
  initialProfile: UserProfile;
  settings: AppSettings;
  onAskMicConsent: () => void;
  onFinish: (profile: UserProfile, testAttempt?: PracticeAttempt) => void;
}

export function Onboarding({ initialProfile, settings, onAskMicConsent, onFinish }: Props) {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [name, setName] = useState(initialProfile.name);
  const [goal, setGoal] = useState<Goal>(initialProfile.goal);
  const [level, setLevel] = useState<Level>(initialProfile.level);
  const [dailyMinutes, setDailyMinutes] = useState<5 | 10 | 15 | 20>(initialProfile.dailyMinutes);
  const [testAttempt, setTestAttempt] = useState<PracticeAttempt | null>(null);
  const [detectedWeakAreas, setDetectedWeakAreas] = useState<WeakArea[]>(['fillers', 'structure']);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [step]);

  const handleTestComplete = (attempt: PracticeAttempt) => {
    setTestAttempt(attempt);
    const weak: WeakArea[] = [];
    if (attempt.fillerCount >= 2) weak.push('fillers');
    if (attempt.wpm > 160 || (attempt.wpm > 0 && attempt.wpm < 95)) weak.push('pacing');
    if (attempt.wordCount < 25) weak.push('structure');
    if (weak.length === 0) weak.push('confidence', 'structure');
    setDetectedWeakAreas(weak);
  };

  const completeOnboarding = () => {
    const unlockedLevels: Level[] =
      level === 'advanced'
        ? ['beginner', 'intermediate', 'advanced']
        : level === 'intermediate'
        ? ['beginner', 'intermediate']
        : ['beginner'];

    const nextProfile: UserProfile = {
      ...initialProfile,
      onboarded: true,
      guideSeen: true,
      name: name.trim() || 'Speaker',
      goal,
      level,
      dailyMinutes,
      weakAreas: detectedWeakAreas,
      unlockedLevels,
      createdAt: new Date().toISOString(),
    };
    onFinish(nextProfile, testAttempt ?? undefined);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1.5rem 1rem' }}>
      <div className="card animate-in" style={{ maxWidth: 680, width: '100%', padding: '2rem' }}>
        {/* Progress bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.25rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <div style={{ width: 32, height: 32, borderRadius: 10, background: 'var(--brand-indigo)', color: 'var(--text-on-brand)', display: 'grid', placeItems: 'center', fontWeight: 800 }}>
              S
            </div>
            <span style={{ fontWeight: 800, fontSize: '1.15rem' }}>SpeakUp</span>
          </div>
          <span className="badge badge-indigo">Step {step} of 5</span>
        </div>

        <div style={{ height: 6, background: 'var(--bg-elevated)', borderRadius: 99, overflow: 'hidden', marginBottom: '1.75rem' }}>
          <div style={{ width: `${(step / 5) * 100}%`, height: '100%', background: 'var(--brand-indigo)', transition: 'width 0.3s ease' }} />
        </div>

        {step === 1 && (
          <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h1 style={{ margin: 0, fontSize: '1.65rem' }}>Welcome! What&apos;s your main speaking goal?</h1>
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
              We&apos;ll tailor your daily 10-minute plan around what matters most to you.
            </p>
            <div>
              <label htmlFor="onboard-name" style={{ display: 'block', fontWeight: 600, marginBottom: '0.35rem' }}>
                Your first name (optional)
              </label>
              <input
                id="onboard-name"
                className="input"
                placeholder="e.g. Alex"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {GOALS.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGoal(g.id)}
                  className="card card-interactive"
                  style={{
                    textAlign: 'left',
                    cursor: 'pointer',
                    padding: '0.9rem 1rem',
                    borderColor: goal === g.id ? 'var(--brand-indigo)' : 'var(--border-subtle)',
                    background: goal === g.id ? 'var(--brand-indigo-soft)' : 'var(--bg-surface)',
                  }}
                >
                  <div style={{ fontWeight: 700 }}>{g.label}</div>
                  <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{g.desc}</div>
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.5rem' }}>
              <button type="button" className="btn btn-primary" onClick={() => setStep(2)}>
                Next <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            <h1 style={{ margin: 0, fontSize: '1.65rem' }}>What&apos;s your current comfort level?</h1>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
              {(
                [
                  ['beginner', 'Beginner', 'I get nervous, use filler words, or lose my train of thought.'],
                  ['intermediate', 'Intermediate', 'I can hold conversations, and want sharper structure & persuasion.'],
                  ['advanced', 'Advanced', 'I speak regularly and want executive polish, nuance, and presence.'],
                ] as const
              ).map(([id, title, desc]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setLevel(id)}
                  className="card card-interactive"
                  style={{
                    textAlign: 'left',
                    cursor: 'pointer',
                    borderColor: level === id ? 'var(--brand-indigo)' : 'var(--border-subtle)',
                    background: level === id ? 'var(--brand-indigo-soft)' : 'var(--bg-surface)',
                  }}
                >
                  <div style={{ fontWeight: 700 }}>{title}</div>
                  <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{desc}</div>
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setStep(1)}>
                Back
              </button>
              <button type="button" className="btn btn-primary" onClick={() => setStep(3)}>
                Next <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            <h1 style={{ margin: 0, fontSize: '1.65rem' }}>How much time can you practice daily?</h1>
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
              Consistency beats intensity. 10 minutes a day is our sweet spot.
            </p>
            <div className="grid-2">
              {([5, 10, 15, 20] as const).map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setDailyMinutes(mins)}
                  className="card card-interactive"
                  style={{
                    textAlign: 'center',
                    cursor: 'pointer',
                    borderColor: dailyMinutes === mins ? 'var(--brand-indigo)' : 'var(--border-subtle)',
                    background: dailyMinutes === mins ? 'var(--brand-indigo-soft)' : 'var(--bg-surface)',
                  }}
                >
                  <div style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--brand-indigo)' }}>{mins} min</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>
                    {mins === 10 ? 'Recommended' : mins < 10 ? 'Quick habit' : 'Deep practice'}
                  </div>
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setStep(2)}>
                Back
              </button>
              <button type="button" className="btn btn-primary" onClick={() => setStep(4)}>
                Quick Speaking Check <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <h1 style={{ margin: 0, fontSize: '1.55rem' }}>30-Second Speaking Check</h1>
            <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
              Speak (or type) for ~30 seconds about: <strong>&ldquo;What is one thing you enjoy doing on weekends and why?&rdquo;</strong> We&apos;ll spot your filler words and pacing to personalize your plan.
            </p>
            <SpeakingRecorder
              kind="onboarding-test"
              activityId="onboarding-test"
              title="Baseline Speaking Check"
              prompt="What is one thing you enjoy doing on weekends and why?"
              targetSeconds={30}
              settings={settings}
              onAskMicConsent={onAskMicConsent}
              onComplete={handleTestComplete}
            />
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.5rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setStep(3)}>
                Back
              </button>
              <button type="button" className="btn btn-primary" onClick={() => setStep(5)}>
                {testAttempt ? 'See Quick Guide' : 'Skip Test for Now'} <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {step === 5 && (
          <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            <h1 style={{ margin: 0, fontSize: '1.6rem' }}>Quick Guide: How SpeakUp Works</h1>
            {testAttempt && (
              <div style={{ padding: '0.85rem 1rem', borderRadius: 'var(--radius-sm)', background: 'var(--brand-emerald-soft)', color: 'var(--brand-emerald)', fontWeight: 600 }}>
                <CheckCircle2 size={16} style={{ verticalAlign: 'middle', marginRight: 6 }} />
                Detected focus areas: {detectedWeakAreas.join(', ')}. Your 10-minute plan is ready!
              </div>
            )}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <div className="card" style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
                <Flame size={22} color="var(--brand-coral)" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ fontWeight: 700 }}>1. Follow Today&apos;s 10-Minute Plan</div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Hit &ldquo;Continue&rdquo; on Home each day for one targeted drill, a 2-minute challenge, and a real-world roleplay.</div>
                </div>
              </div>
              <div className="card" style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
                <Mic size={22} color="var(--brand-indigo)" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ fontWeight: 700 }}>2. Honest Metrics + Self-Checks</div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>We only score what can truly be measured (speed, filler words, duration) and give you checklists for tone &amp; posture.</div>
                </div>
              </div>
              <div className="card" style={{ display: 'flex', gap: '0.85rem', alignItems: 'flex-start' }}>
                <ShieldCheck size={22} color="var(--brand-emerald)" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ fontWeight: 700 }}>3. Private, Offline-First &amp; Optional AI</div>
                  <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>No logins or leaderboards. Recordings stay in your browser&apos;s IndexedDB. Optional AI works with your own API key.</div>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.25rem' }}>
              <button type="button" className="btn btn-secondary" onClick={() => setStep(4)}>
                Back
              </button>
              <button type="button" className="btn btn-primary" onClick={completeOnboarding}>
                <Sparkles size={16} /> Start My Practice <Compass size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
