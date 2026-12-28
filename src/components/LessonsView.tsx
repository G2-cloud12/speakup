import { CheckCircle2, Lock, BookOpen, Volume2 } from 'lucide-react';
import type { Level } from '../types';
import { LESSONS } from '../data/curriculum';

interface Props {
  unlockedLevels: Level[];
  completedLessonIds: string[];
  xp: number;
  onToggleLesson: (lessonId: string) => void;
}

export function LessonsView({ unlockedLevels, completedLessonIds, xp, onToggleLesson }: Props) {
  const speakSummary = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.rate = 0.96;
    window.speechSynthesis.speak(u);
  };

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem' }}>
        <div>
          <h1 style={{ margin: '0 0 0.2rem', fontSize: '1.6rem' }}>Core Communication Lessons</h1>
          <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
            Works 100% offline. Earn XP from any practice to unlock Intermediate (120 XP) and Advanced (300 XP).
          </p>
        </div>
        <span className="badge badge-indigo" style={{ fontSize: '0.9rem', padding: '0.45rem 0.9rem' }}>
          {xp} XP • Unlocked: {unlockedLevels.join(', ')}
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        {LESSONS.map((lesson) => {
          const unlocked = unlockedLevels.includes(lesson.level);
          const done = completedLessonIds.includes(lesson.id);
          return (
            <div
              key={lesson.id}
              className="card"
              style={{
                opacity: unlocked ? 1 : 0.65,
                borderColor: done ? 'var(--brand-emerald)' : 'var(--border-subtle)',
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '0.75rem' }}>
                <div>
                  <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center', marginBottom: '0.35rem' }}>
                    <span className="badge badge-violet" style={{ textTransform: 'capitalize' }}>
                      {lesson.pillar.replace('-', ' ')}
                    </span>
                    <span className="badge badge-indigo" style={{ textTransform: 'capitalize' }}>
                      {lesson.level} • {lesson.readMinutes} min
                    </span>
                  </div>
                  <h2 style={{ margin: 0, fontSize: '1.2rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
                    <BookOpen size={18} color="var(--brand-indigo)" /> {lesson.title}
                  </h2>
                </div>

                {!unlocked ? (
                  <span className="badge badge-amber">
                    <Lock size={14} /> Unlock at {lesson.level === 'intermediate' ? '120 XP' : '300 XP'}
                  </span>
                ) : (
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button
                      type="button"
                      className="btn btn-secondary"
                      onClick={() => speakSummary(`${lesson.title}. ${lesson.summary}. ${lesson.keyPoints.join(' ')}`)}
                    >
                      <Volume2 size={15} /> Listen
                    </button>
                    <button
                      type="button"
                      className={`btn ${done ? 'btn-secondary' : 'btn-primary'}`}
                      onClick={() => onToggleLesson(lesson.id)}
                    >
                      <CheckCircle2 size={16} /> {done ? 'Completed' : 'Mark Complete (+20 XP)'}
                    </button>
                  </div>
                )}
              </div>

              <p style={{ margin: '0 0 0.75rem', color: 'var(--text-secondary)' }}>{lesson.summary}</p>
              <ul style={{ margin: '0 0 0.75rem', paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                {lesson.keyPoints.map((pt) => (
                  <li key={pt}>{pt}</li>
                ))}
              </ul>
              <div style={{ padding: '0.7rem 0.9rem', borderRadius: 'var(--radius-sm)', background: 'var(--bg-canvas)', fontSize: '0.9rem' }}>
                <strong>Try it today:</strong> {lesson.tryItNow}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
