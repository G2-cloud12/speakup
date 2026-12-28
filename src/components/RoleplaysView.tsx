import { useState } from 'react';
import { Lock, MessageSquare, Sparkles } from 'lucide-react';
import type { AppSettings, Level, PracticeAttempt } from '../types';
import { ROLEPLAYS, type RoleplayScenario } from '../data/curriculum';
import { SpeakingRecorder } from './SpeakingRecorder';

interface Props {
  settings: AppSettings;
  unlockedLevels: Level[];
  onAskMicConsent: () => void;
  onComplete: (attempt: PracticeAttempt) => void;
}

export function RoleplaysView({ settings, unlockedLevels, onAskMicConsent, onComplete }: Props) {
  const [selected, setSelected] = useState<RoleplayScenario>(ROLEPLAYS[0]);
  const [turnIndex, setTurnIndex] = useState(0);
  const [aiReply, setAiReply] = useState<string | null>(null);
  const [aiBusy, setAiBusy] = useState(false);

  const handleComplete = async (attempt: PracticeAttempt) => {
    onComplete(attempt);
    if (turnIndex < selected.partnerLines.length - 1) {
      setTurnIndex((i) => i + 1);
    }

    if (settings.aiApiKey.trim() && attempt.transcript.trim()) {
      setAiBusy(true);
      try {
        const prompt = `You are playing the conversation partner in a "${selected.title}" roleplay.\nContext: ${selected.context}\nThe user just said: "${attempt.transcript}".\nReply naturally in 2 short sentences in character, then add 1 brief coaching tip.`;
        if (settings.aiProvider === 'gemini') {
          const res = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(settings.aiApiKey.trim())}`,
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
            }
          );
          const data = await res.json();
          setAiReply(data?.candidates?.[0]?.content?.parts?.[0]?.text ?? null);
        } else {
          const res = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${settings.aiApiKey.trim()}`,
            },
            body: JSON.stringify({
              model: settings.aiModel || 'gpt-4o-mini',
              messages: [{ role: 'user', content: prompt }],
              max_tokens: 160,
            }),
          });
          const data = await res.json();
          setAiReply(data?.choices?.[0]?.message?.content ?? null);
        }
      } catch {
        setAiReply(null);
      } finally {
        setAiBusy(false);
      }
    }
  };

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div>
        <h1 style={{ margin: '0 0 0.2rem', fontSize: '1.6rem' }}>Real-World Roleplays</h1>
        <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
          Practice high-stakes conversations offline with built-in prompts, or connect your own AI key for dynamic replies.
        </p>
      </div>

      <div className="grid-2">
        {ROLEPLAYS.map((rp) => {
          const unlocked = unlockedLevels.includes(rp.level);
          const active = selected.id === rp.id;
          return (
            <button
              key={rp.id}
              type="button"
              disabled={!unlocked}
              onClick={() => {
                setSelected(rp);
                setTurnIndex(0);
                setAiReply(null);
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
                <span className="badge badge-violet">{rp.badge} • {rp.level}</span>
                {!unlocked && <Lock size={15} color="var(--text-muted)" />}
              </div>
              <div style={{ fontWeight: 700, marginBottom: '0.2rem' }}>{rp.title}</div>
              <div style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>{rp.context}</div>
            </button>
          );
        })}
      </div>

      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.25rem' }}>{selected.title}</h2>
          <span className="badge badge-indigo">Turn {turnIndex + 1} of {selected.partnerLines.length}</span>
        </div>

        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
          <strong>Goal:</strong> {selected.goal}
        </p>

        <div style={{ padding: '1rem', borderRadius: 'var(--radius-sm)', background: 'var(--brand-violet-soft)', display: 'flex', gap: '0.75rem', alignItems: 'flex-start' }}>
          <MessageSquare size={20} color="var(--brand-violet)" style={{ flexShrink: 0, marginTop: 2 }} />
          <div>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--brand-violet)', textTransform: 'uppercase' }}>
              Partner says:
            </div>
            <div style={{ fontWeight: 600, fontSize: '1.02rem' }}>&ldquo;{selected.partnerLines[turnIndex]}&rdquo;</div>
          </div>
        </div>

        {aiBusy && <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>Generating optional AI partner reply...</div>}
        {aiReply && (
          <div style={{ padding: '1rem', borderRadius: 'var(--radius-sm)', background: 'var(--brand-indigo-soft)', whiteSpace: 'pre-wrap' }}>
            <div style={{ fontWeight: 700, color: 'var(--brand-indigo)', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.25rem' }}>
              <Sparkles size={15} /> AI Partner &amp; Coach Reply
            </div>
            {aiReply}
          </div>
        )}

        <SpeakingRecorder
          key={`${selected.id}-${turnIndex}`}
          kind="roleplay"
          activityId={selected.id}
          title={selected.title}
          prompt={selected.partnerLines[turnIndex]}
          targetSeconds={60}
          settings={settings}
          selfCheckLabels={selected.selfCheckItems}
          onAskMicConsent={onAskMicConsent}
          onComplete={handleComplete}
        />
      </div>
    </div>
  );
}
