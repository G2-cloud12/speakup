import { useState } from 'react';
import { Shuffle, Sparkles } from 'lucide-react';
import type { AppSettings, PracticeAttempt } from '../types';
import { CHALLENGE_TOPICS } from '../data/curriculum';
import { SpeakingRecorder } from './SpeakingRecorder';

interface Props {
  settings: AppSettings;
  attempts: PracticeAttempt[];
  onAskMicConsent: () => void;
  onComplete: (attempt: PracticeAttempt) => void;
}

export function DailyChallengeView({ settings, attempts, onAskMicConsent, onComplete }: Props) {
  const dayIndex = new Date().getDate() % CHALLENGE_TOPICS.length;
  const [topicIdx, setTopicIdx] = useState(dayIndex);
  const current = CHALLENGE_TOPICS[topicIdx];

  const challengeAttempts = attempts.filter((a) => a.kind === 'daily-challenge');
  const previousAttempt = challengeAttempts[0] ?? null;

  const pickRandomTopic = () => {
    let next = Math.floor(Math.random() * CHALLENGE_TOPICS.length);
    if (next === topicIdx) next = (topicIdx + 1) % CHALLENGE_TOPICS.length;
    setTopicIdx(next);
  };

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 style={{ margin: '0 0 0.2rem', fontSize: '1.6rem' }}>Daily 2-Minute Speaking Challenge</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
            Practice thinking on your feet. Record, replay, and compare attempts.
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={pickRandomTopic}>
          <Shuffle size={16} /> New Random Topic
        </button>
      </div>

      <div className="card" style={{ borderLeft: '4px solid var(--brand-indigo)' }}>
        <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', marginBottom: '0.5rem' }}>
          <span className="badge badge-indigo">{current.category}</span>
          <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>2:00 target</span>
        </div>
        <h2 style={{ margin: '0 0 0.5rem', fontSize: '1.3rem' }}>{current.topic}</h2>
        <p style={{ margin: 0, fontSize: '0.92rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
          <Sparkles size={15} color="var(--brand-amber)" /> Hint: {current.hint}
        </p>
      </div>

      <SpeakingRecorder
        kind="daily-challenge"
        activityId="daily-challenge"
        title={`2-Min Challenge (${current.category})`}
        prompt={current.topic}
        targetSeconds={120}
        settings={settings}
        previousAttempt={previousAttempt}
        selfCheckLabels={[
          'I stayed on topic from start to finish',
          'I used a clear opening and closing sentence',
        ]}
        onAskMicConsent={onAskMicConsent}
        onComplete={onComplete}
      />

      {challengeAttempts.length > 0 && (
        <div className="card">
          <h3 style={{ margin: '0 0 0.75rem' }}>Recent Challenge Attempts</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
            {challengeAttempts.slice(0, 4).map((att) => (
              <div
                key={att.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                  padding: '0.65rem 0.85rem',
                  borderRadius: 'var(--radius-sm)',
                  background: 'var(--bg-canvas)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{att.prompt.slice(0, 68)}...</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    {new Date(att.date).toLocaleString()} • {att.durationSec}s
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <span className="badge badge-emerald">{att.wpm} WPM</span>
                  <span className="badge badge-amber">{att.fillerCount} fillers</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
