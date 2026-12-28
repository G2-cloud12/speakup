import { useState } from 'react';
import { Gamepad2, Lock, Shuffle, AlertTriangle } from 'lucide-react';
import type { AppSettings, Level, PracticeAttempt } from '../types';
import { GAMES, type GameItem } from '../data/curriculum';
import { SpeakingRecorder } from './SpeakingRecorder';

interface Props {
  settings: AppSettings;
  unlockedLevels: Level[];
  onAskMicConsent: () => void;
  onComplete: (attempt: PracticeAttempt) => void;
}

export function GamesView({ settings, unlockedLevels, onAskMicConsent, onComplete }: Props) {
  const [selected, setSelected] = useState<GameItem>(GAMES[0]);
  const [roundIdx, setRoundIdx] = useState(0);
  const [tabooHits, setTabooHits] = useState<string[]>([]);

  const round = selected.rounds[roundIdx];

  const handleComplete = (attempt: PracticeAttempt) => {
    if (round.forbidden && attempt.transcript) {
      const lower = attempt.transcript.toLowerCase();
      const hits = round.forbidden.filter((w) => new RegExp(`\\b${w}\\b`, 'i').test(lower));
      setTabooHits(hits);
    } else {
      setTabooHits([]);
    }
    onComplete(attempt);
  };

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div>
        <h1 style={{ margin: '0 0 0.2rem', fontSize: '1.6rem' }}>Speaking Games</h1>
        <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
          Quick, playful rounds to build agility, storytelling, and diplomacy.
        </p>
      </div>

      <div className="grid-3">
        {GAMES.map((g) => {
          const unlocked = unlockedLevels.includes(g.level);
          const active = selected.id === g.id;
          return (
            <button
              key={g.id}
              type="button"
              disabled={!unlocked}
              onClick={() => {
                setSelected(g);
                setRoundIdx(0);
                setTabooHits([]);
              }}
              className="card card-interactive"
              style={{
                textAlign: 'left',
                cursor: unlocked ? 'pointer' : 'not-allowed',
                borderColor: active ? 'var(--brand-indigo)' : 'var(--border-subtle)',
                background: active ? 'var(--brand-indigo-soft)' : 'var(--bg-surface)',
                opacity: unlocked ? 1 : 0.65,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                <span className="badge badge-coral"><Gamepad2 size={13} /> {g.level}</span>
                {!unlocked && <Lock size={15} color="var(--text-muted)" />}
              </div>
              <div style={{ fontWeight: 700, marginBottom: '0.2rem' }}>{g.title}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{g.description}</div>
            </button>
          );
        })}
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.25rem' }}>{selected.title}</h2>
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setRoundIdx((i) => (i + 1) % selected.rounds.length);
              setTabooHits([]);
            }}
          >
            <Shuffle size={15} /> Next Card ({roundIdx + 1}/{selected.rounds.length})
          </button>
        </div>

        <div style={{ padding: '1rem', borderRadius: 'var(--radius-sm)', background: 'var(--bg-canvas)', border: '1px solid var(--border-subtle)' }}>
          <div style={{ fontWeight: 700, fontSize: '1.15rem', marginBottom: '0.4rem' }}>{round.prompt}</div>
          {round.bluntSentence && (
            <div style={{ fontSize: '1.05rem', color: 'var(--brand-rose)', fontWeight: 600, marginBottom: '0.5rem' }}>
              {round.bluntSentence}
            </div>
          )}
          {round.forbidden && (
            <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap', alignItems: 'center', marginBottom: '0.4rem' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--brand-rose)' }}>Forbidden words:</span>
              {round.forbidden.map((w) => (
                <span key={w} className="badge" style={{ background: 'var(--brand-rose-soft)', color: 'var(--brand-rose)' }}>
                  {w}
                </span>
              ))}
            </div>
          )}
          <div style={{ fontSize: '0.88rem', color: 'var(--text-secondary)' }}>{round.exampleHint}</div>
        </div>

        {tabooHits.length > 0 && (
          <div className="card" style={{ background: 'var(--brand-amber-soft)', color: 'var(--brand-amber)', display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <AlertTriangle size={18} /> Oops! You used forbidden word(s): <strong>{tabooHits.join(', ')}</strong>. Try again!
          </div>
        )}

        <SpeakingRecorder
          key={`${selected.id}-${roundIdx}`}
          kind="game"
          activityId={selected.id}
          title={selected.title}
          prompt={round.prompt}
          targetSeconds={30}
          settings={settings}
          onAskMicConsent={onAskMicConsent}
          onComplete={handleComplete}
        />
      </div>
    </div>
  );
}
