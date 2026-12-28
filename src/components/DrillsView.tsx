import { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, Lock, Volume2, AlertCircle } from 'lucide-react';
import type { AppSettings, Level, PracticeAttempt } from '../types';
import { DRILLS, type DrillItem } from '../data/curriculum';
import { SpeakingRecorder } from './SpeakingRecorder';
import { describeMediaError } from '../utils/speech';

interface Props {
  settings: AppSettings;
  unlockedLevels: Level[];
  initialDrillId?: string;
  onAskMicConsent: () => void;
  onAskCameraConsent: () => void;
  onComplete: (attempt: PracticeAttempt) => void;
}

export function DrillsView({
  settings,
  unlockedLevels,
  initialDrillId,
  onAskMicConsent,
  onAskCameraConsent,
  onComplete,
}: Props) {
  const [selected, setSelected] = useState<DrillItem>(() => {
    return DRILLS.find((d) => d.id === initialDrillId) ?? DRILLS[0];
  });
  const [showCaptions, setShowCaptions] = useState(true);
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraConsentPending, setCameraConsentPending] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const camStreamRef = useRef<MediaStream | null>(null);

  const stopCamera = () => {
    camStreamRef.current?.getTracks().forEach((t) => t.stop());
    camStreamRef.current = null;
    setCameraOn(false);
  };

  useEffect(() => {
    return () => stopCamera();
  }, [selected.id]);

  const startCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError('Camera is not supported in this browser. You can still practice posture using the self-check list.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      camStreamRef.current = stream;
      onAskCameraConsent();
      setCameraOn(true);
      window.setTimeout(() => {
        if (videoRef.current) videoRef.current.srcObject = stream;
      }, 40);
    } catch (err) {
      setCameraError(describeMediaError(err));
    }
  };

  const playAudioScript = (text: string) => {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 0.96;
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div>
        <h1 style={{ margin: '0 0 0.2rem', fontSize: '1.6rem' }}>Targeted Speaking Drills</h1>
        <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
          Build core habits: pausing, clarity, PREP structure, active listening, and posture.
        </p>
      </div>

      {/* Drill Selector */}
      <div className="grid-3">
        {DRILLS.map((d) => {
          const unlocked = unlockedLevels.includes(d.level);
          const active = selected.id === d.id;
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => unlocked && setSelected(d)}
              className="card card-interactive"
              disabled={!unlocked}
              style={{
                textAlign: 'left',
                cursor: unlocked ? 'pointer' : 'not-allowed',
                borderColor: active ? 'var(--brand-indigo)' : 'var(--border-subtle)',
                background: active ? 'var(--brand-indigo-soft)' : 'var(--bg-surface)',
                opacity: unlocked ? 1 : 0.65,
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.35rem' }}>
                <span className="badge badge-indigo" style={{ textTransform: 'capitalize' }}>
                  {d.level} • {d.durationMin}m
                </span>
                {!unlocked && <Lock size={15} color="var(--text-muted)" />}
              </div>
              <div style={{ fontWeight: 700, marginBottom: '0.2rem' }}>{d.title}</div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>{d.summary}</div>
            </button>
          );
        })}
      </div>

      {/* Active Drill Workspace */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <h2 style={{ margin: 0, fontSize: '1.3rem' }}>{selected.title}</h2>
          <span className="badge badge-emerald" style={{ textTransform: 'capitalize' }}>{selected.level}</span>
        </div>

        <p style={{ margin: 0, fontSize: '1.02rem', fontWeight: 500 }}>{selected.prompt}</p>
        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          <strong>Coach tip:</strong> {selected.tip}
        </p>

        {/* Listen & Summarize Audio + Captions */}
        {selected.audioScript && (
          <div style={{ padding: '1rem', borderRadius: 'var(--radius-sm)', background: 'var(--bg-canvas)', border: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-primary" onClick={() => playAudioScript(selected.audioScript!)}>
                <Volume2 size={16} /> Play Audio Briefing
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setShowCaptions((c) => !c)}>
                {showCaptions ? 'Hide Captions' : 'Show Captions'}
              </button>
            </div>
            {showCaptions && (
              <div style={{ fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                <strong>Captions:</strong> &ldquo;{selected.audioScript}&rdquo;
              </div>
            )}
          </div>
        )}

        {/* Eye Contact & Posture Optional Camera Mirror */}
        {selected.category === 'posture' && (
          <div style={{ padding: '1rem', borderRadius: 'var(--radius-sm)', background: 'var(--bg-canvas)', border: '1px solid var(--border-subtle)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <strong>Optional Camera Mirror (100% Local)</strong>
              {!cameraOn ? (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => (settings.cameraConsentAsked ? void startCamera() : setCameraConsentPending(true))}
                >
                  <Camera size={16} /> Enable Camera Mirror
                </button>
              ) : (
                <button type="button" className="btn btn-danger" onClick={stopCamera}>
                  <CameraOff size={16} /> Turn Off Camera
                </button>
              )}
            </div>

            {cameraConsentPending && (
              <div className="card" style={{ borderColor: 'var(--brand-indigo)', background: 'var(--brand-indigo-soft)' }}>
                <p style={{ margin: '0 0 0.6rem', fontWeight: 600 }}>
                  Allow camera access for your local mirror? Video is never recorded or sent anywhere.
                </p>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => {
                      setCameraConsentPending(false);
                      void startCamera();
                    }}
                  >
                    Allow Camera
                  </button>
                  <button type="button" className="btn btn-secondary" onClick={() => setCameraConsentPending(false)}>
                    Cancel
                  </button>
                </div>
              </div>
            )}

            {cameraError && (
              <div style={{ color: 'var(--brand-rose)', display: 'flex', gap: '0.5rem', alignItems: 'center', fontSize: '0.9rem' }}>
                <AlertCircle size={16} /> {cameraError}
              </div>
            )}

            {cameraOn && (
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                style={{ width: '100%', maxWidth: 420, borderRadius: 'var(--radius-sm)', transform: 'scaleX(-1)', background: '#000' }}
              />
            )}
          </div>
        )}

        <SpeakingRecorder
          key={selected.id}
          kind="drill"
          activityId={selected.id}
          title={selected.title}
          prompt={selected.prompt}
          targetSeconds={selected.durationMin * 60}
          settings={settings}
          selfCheckLabels={selected.selfCheckItems}
          onAskMicConsent={onAskMicConsent}
          onComplete={onComplete}
        />
      </div>
    </div>
  );
}
