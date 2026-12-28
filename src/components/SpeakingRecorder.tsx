import { useEffect, useRef, useState } from 'react';
import { Mic, Square, RotateCcw, Keyboard, Play, AlertCircle, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import type { AppSettings, PracticeAttempt } from '../types';
import { getRecordingBlob, saveRecordingBlob } from '../utils/indexedDb';
import { todayKey } from '../utils/storage';
import {
  analyzeTranscript,
  createSpeechRecognition,
  describeMediaError,
  getSpeechSupport,
  type SpeechRecController,
} from '../utils/speech';

interface Props {
  kind: PracticeAttempt['kind'];
  activityId: string;
  title: string;
  prompt: string;
  targetSeconds: number;
  settings: AppSettings;
  previousAttempt?: PracticeAttempt | null;
  selfCheckLabels?: string[];
  onAskMicConsent: () => void;
  onComplete: (attempt: PracticeAttempt) => void;
  autoSubmit?: boolean;
}

export function SpeakingRecorder({
  kind,
  activityId,
  title,
  prompt,
  targetSeconds,
  settings,
  previousAttempt,
  selfCheckLabels,
  onAskMicConsent,
  onComplete,
}: Props) {
  const support = getSpeechSupport();
  const [mode, setMode] = useState<'voice' | 'text'>(support.hasMic && support.hasMediaRecorder ? 'voice' : 'text');
  const [consentPending, setConsentPending] = useState(false);
  const [recording, setRecording] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const [transcript, setTranscript] = useState('');
  const [textInput, setTextInput] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [latestAttempt, setLatestAttempt] = useState<PracticeAttempt | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [prevAudioUrl, setPrevAudioUrl] = useState<string | null>(null);
  const [selfChecks, setSelfChecks] = useState<Record<string, boolean>>({});
  const [aiFeedback, setAiFeedback] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const speechRecRef = useRef<SpeechRecController | null>(null);
  const timerRef = useRef<number | null>(null);
  const transcriptRef = useRef('');
  const elapsedRef = useRef(0);

  useEffect(() => {
    transcriptRef.current = transcript;
  }, [transcript]);

  useEffect(() => {
    elapsedRef.current = elapsed;
  }, [elapsed]);

  useEffect(() => {
    let active = true;
    if (previousAttempt?.hasAudio) {
      getRecordingBlob(previousAttempt.id)
        .then((blob) => {
          if (active && blob) setPrevAudioUrl(URL.createObjectURL(blob));
        })
        .catch(() => {});
    }
    return () => {
      active = false;
    };
  }, [previousAttempt]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      speechRecRef.current?.stop();
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (audioUrl) URL.revokeObjectURL(audioUrl);
      if (prevAudioUrl) URL.revokeObjectURL(prevAudioUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const beginRecording = async () => {
    setErrorMsg(null);
    setStatusMsg(null);
    setLatestAttempt(null);
    setAiFeedback(null);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      onAskMicConsent();

      const recorder = new MediaRecorder(stream);
      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: recorder.mimeType || 'audio/webm' });
        stream.getTracks().forEach((t) => t.stop());
        const duration = Math.max(elapsedRef.current, 1);
        const finalTranscript = transcriptRef.current.trim();
        const analysis = analyzeTranscript(finalTranscript, duration);
        const id = `att_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

        let hasAudio = false;
        try {
          await saveRecordingBlob(id, blob);
          hasAudio = true;
          const url = URL.createObjectURL(blob);
          setAudioUrl((old) => {
            if (old) URL.revokeObjectURL(old);
            return url;
          });
        } catch {
          hasAudio = false;
        }

        const attempt: PracticeAttempt = {
          id,
          date: new Date().toISOString(),
          dayKey: todayKey(),
          kind,
          activityId,
          title,
          prompt,
          durationSec: duration,
          wordCount: analysis.wordCount,
          wpm: analysis.wpm,
          fillerCount: analysis.fillerCount,
          fillersFound: analysis.fillersFound,
          transcript: finalTranscript,
          inputMode: 'voice',
          hasAudio,
          doneWell: analysis.doneWell,
          toFix: analysis.toFix,
          selfChecks,
        };
        setLatestAttempt(attempt);
        onComplete(attempt);
      };

      mediaRecorderRef.current = recorder;
      setTranscript('');
      transcriptRef.current = '';
      setElapsed(0);
      elapsedRef.current = 0;

      if (support.hasSpeechRecognition) {
        const rec = createSpeechRecognition(
          (txt) => {
            setTranscript(txt);
            transcriptRef.current = txt;
          },
          (msg) => setStatusMsg(msg)
        );
        speechRecRef.current = rec;
        rec?.start();
      } else {
        setStatusMsg('Live transcription is not supported in this browser (try Chrome/Edge), but your audio is still recorded locally.');
      }

      recorder.start();
      setRecording(true);
      timerRef.current = window.setInterval(() => {
        setElapsed((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      setErrorMsg(describeMediaError(err));
      setMode('text');
    }
  };

  const handleStartClick = () => {
    if (!settings.micConsentAsked) {
      setConsentPending(true);
      return;
    }
    void beginRecording();
  };

  const stopRecording = () => {
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    speechRecRef.current?.stop();
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    setRecording(false);
  };

  const submitTextMode = () => {
    const cleaned = textInput.trim();
    if (!cleaned) {
      setErrorMsg('Please write a short response before submitting.');
      return;
    }
    setErrorMsg(null);
    const estDuration = Math.max(Math.round(cleaned.split(/\s+/).length * 0.5), 10);
    const analysis = analyzeTranscript(cleaned, estDuration);
    const attempt: PracticeAttempt = {
      id: `att_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      date: new Date().toISOString(),
      dayKey: todayKey(),
      kind,
      activityId,
      title,
      prompt,
      durationSec: estDuration,
      wordCount: analysis.wordCount,
      wpm: analysis.wpm,
      fillerCount: analysis.fillerCount,
      fillersFound: analysis.fillersFound,
      transcript: cleaned,
      inputMode: 'text',
      hasAudio: false,
      doneWell: analysis.doneWell,
      toFix: analysis.toFix,
      selfChecks,
    };
    setLatestAttempt(attempt);
    onComplete(attempt);
  };

  const requestAiFeedback = async () => {
    if (!latestAttempt || !settings.aiApiKey.trim()) return;
    setAiLoading(true);
    setAiFeedback(null);
    try {
      const userPrompt = `Give concise, encouraging communication coaching (max 3 bullet points) for this speaking practice.\nPrompt: ${prompt}\nTranscript: ${latestAttempt.transcript || '(no transcript captured)'}\nMeasured: ${latestAttempt.wpm} WPM, ${latestAttempt.fillerCount} filler words.`;
      if (settings.aiProvider === 'gemini') {
        const res = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${encodeURIComponent(settings.aiApiKey.trim())}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: userPrompt }] }] }),
          }
        );
        const data = await res.json();
        const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
        setAiFeedback(text || 'Could not parse Gemini response. Check your API key in Settings.');
      } else {
        const res = await fetch('https://api.openai.com/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${settings.aiApiKey.trim()}`,
          },
          body: JSON.stringify({
            model: settings.aiModel || 'gpt-4o-mini',
            messages: [
              { role: 'system', content: 'You are a supportive speaking coach. Keep feedback brief and actionable.' },
              { role: 'user', content: userPrompt },
            ],
            max_tokens: 220,
          }),
        });
        const data = await res.json();
        const text = data?.choices?.[0]?.message?.content;
        setAiFeedback(text || data?.error?.message || 'Could not parse OpenAI response.');
      }
    } catch {
      setAiFeedback('Network error contacting AI provider. Your local feedback above still works offline.');
    } finally {
      setAiLoading(false);
    }
  };

  const formatTime = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      {/* Mode Switcher */}
      <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            className={`btn ${mode === 'voice' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setMode('voice')}
            disabled={recording}
          >
            <Mic size={16} /> Voice Mode
          </button>
          <button
            type="button"
            className={`btn ${mode === 'text' ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setMode('text')}
            disabled={recording}
          >
            <Keyboard size={16} /> Text Fallback
          </button>
        </div>
        <span style={{ color: 'var(--text-muted)', fontSize: '0.88rem', fontWeight: 600 }}>
          Target: {formatTime(targetSeconds)}
        </span>
      </div>

      {/* Explicit Mic Permission Prompt */}
      {consentPending && (
        <div className="card animate-in" style={{ borderColor: 'var(--brand-indigo)', background: 'var(--brand-indigo-soft)' }}>
          <p style={{ margin: '0 0 0.5rem', fontWeight: 700 }}>Allow microphone access?</p>
          <p style={{ margin: '0 0 0.85rem', color: 'var(--text-secondary)', fontSize: '0.92rem' }}>
            Your audio recordings stay in your browser&apos;s local IndexedDB storage and are never uploaded to SpeakUp servers.
            {support.hasSpeechRecognition ? ' Note: your browser’s built-in speech recognition may send audio to your browser vendor (Google/Apple/Microsoft) to generate live text.' : ''}
          </p>
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setConsentPending(false);
                void beginRecording();
              }}
            >
              Allow &amp; Start Recording
            </button>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setConsentPending(false);
                setMode('text');
              }}
            >
              Use Text Mode Instead
            </button>
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="card" role="alert" style={{ borderColor: 'var(--brand-rose)', background: 'var(--brand-rose-soft)', color: 'var(--brand-rose)', display: 'flex', gap: '0.6rem', alignItems: 'flex-start' }}>
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{errorMsg}</span>
        </div>
      )}

      {statusMsg && (
        <div className="card" style={{ background: 'var(--brand-amber-soft)', color: 'var(--brand-amber)', fontSize: '0.9rem' }}>
          {statusMsg}
        </div>
      )}

      {/* Voice Mode */}
      {mode === 'voice' && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1rem', textAlign: 'center', padding: '1.75rem 1.25rem' }}>
          <div style={{ fontSize: '2.25rem', fontWeight: 800, fontVariantNumeric: 'tabular-nums', color: recording ? 'var(--brand-indigo)' : 'var(--text-primary)' }}>
            {formatTime(elapsed)} <span style={{ fontSize: '1rem', color: 'var(--text-muted)', fontWeight: 600 }}>/ {formatTime(targetSeconds)}</span>
          </div>

          {!recording ? (
            <button
              type="button"
              className="btn btn-primary"
              style={{ padding: '0.95rem 1.8rem', borderRadius: 'var(--radius-pill)', fontSize: '1.02rem' }}
              onClick={handleStartClick}
            >
              <Mic size={20} /> {latestAttempt ? 'Record Retry' : 'Start Speaking'}
            </button>
          ) : (
            <button
              type="button"
              className="btn btn-danger pulse-recording"
              style={{ padding: '0.95rem 1.8rem', borderRadius: 'var(--radius-pill)', fontSize: '1.02rem' }}
              onClick={stopRecording}
            >
              <Square size={18} /> Stop &amp; Analyze
            </button>
          )}

          {/* Live Transcript */}
          {(recording || transcript) && (
            <div style={{ width: '100%', textAlign: 'left', background: 'var(--bg-canvas)', borderRadius: 'var(--radius-sm)', padding: '0.9rem', border: '1px solid var(--border-subtle)' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: '0.35rem', textTransform: 'uppercase' }}>
                Live Transcript
              </div>
              <p style={{ margin: 0, color: transcript ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                {transcript || 'Listening... speak naturally.'}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Text Fallback Mode */}
      {mode === 'text' && (
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
          <label htmlFor={`text-resp-${activityId}`} style={{ fontWeight: 600 }}>
            Write what you would say out loud:
          </label>
          <textarea
            id={`text-resp-${activityId}`}
            className="textarea"
            rows={4}
            placeholder="Type your response here. We'll still check word count, clarity, and filler words..."
            value={textInput}
            onChange={(e) => setTextInput(e.target.value)}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-primary" onClick={submitTextMode}>
              Analyze Response <ArrowRight size={16} />
            </button>
          </div>
        </div>
      )}

      {/* Self-check list (only for non-measurable skills) */}
      {selfCheckLabels && selfCheckLabels.length > 0 && (
        <div className="card">
          <div style={{ fontWeight: 700, marginBottom: '0.5rem' }}>Self-Check (Things a mic can&apos;t measure)</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
            {selfCheckLabels.map((label) => (
              <label key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.55rem', cursor: 'pointer', color: 'var(--text-secondary)' }}>
                <input
                  type="checkbox"
                  checked={Boolean(selfChecks[label])}
                  onChange={(e) => setSelfChecks((prev) => ({ ...prev, [label]: e.target.checked }))}
                />
                <span>{label}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Post-attempt Feedback + Replay + Compare */}
      {latestAttempt && (
        <div className="card animate-in" style={{ borderColor: 'var(--brand-indigo)', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            <span className="badge badge-indigo">Attempt Saved Locally</span>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span className="badge badge-emerald">{latestAttempt.wpm} WPM</span>
              <span className="badge badge-amber">{latestAttempt.fillerCount} Fillers</span>
              <span className="badge badge-violet">{latestAttempt.wordCount} Words</span>
            </div>
          </div>

          <div className="grid-2">
            <div style={{ padding: '0.85rem', borderRadius: 'var(--radius-sm)', background: 'var(--brand-emerald-soft)' }}>
              <div style={{ fontWeight: 700, color: 'var(--brand-emerald)', display: 'flex', alignItems: 'center', gap: '0.35rem', marginBottom: '0.25rem' }}>
                <CheckCircle2 size={16} /> One Thing Done Well
              </div>
              <p style={{ margin: 0, fontSize: '0.92rem' }}>{latestAttempt.doneWell}</p>
            </div>
            <div style={{ padding: '0.85rem', borderRadius: 'var(--radius-sm)', background: 'var(--brand-amber-soft)' }}>
              <div style={{ fontWeight: 700, color: 'var(--brand-amber)', marginBottom: '0.25rem' }}>
                → One Thing to Fix
              </div>
              <p style={{ margin: 0, fontSize: '0.92rem' }}>{latestAttempt.toFix}</p>
            </div>
          </div>

          {/* Replay & Compare */}
          {(audioUrl || prevAudioUrl) && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem', background: 'var(--bg-canvas)', padding: '0.85rem', borderRadius: 'var(--radius-sm)' }}>
              {audioUrl && (
                <div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.3rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                    <Play size={14} /> Replay This Attempt
                  </div>
                  <audio controls src={audioUrl} style={{ width: '100%' }} />
                </div>
              )}
              {prevAudioUrl && previousAttempt && (
                <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '0.6rem' }}>
                  <div style={{ fontSize: '0.82rem', fontWeight: 700, marginBottom: '0.3rem', color: 'var(--text-secondary)' }}>
                    Compare with Previous Attempt ({previousAttempt.wpm} WPM, {previousAttempt.fillerCount} fillers)
                  </div>
                  <audio controls src={prevAudioUrl} style={{ width: '100%' }} />
                </div>
              )}
            </div>
          )}

          {/* Optional BYO AI Feedback */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => {
                setLatestAttempt(null);
                setTranscript('');
                setTextInput('');
              }}
            >
              <RotateCcw size={15} /> Retry
            </button>

            {settings.aiApiKey.trim() ? (
              <button type="button" className="btn btn-primary" onClick={requestAiFeedback} disabled={aiLoading}>
                <Sparkles size={15} /> {aiLoading ? 'Getting AI Coaching...' : 'Get Optional AI Coaching'}
              </button>
            ) : (
              <span style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                Want AI coaching? Add your own API key in Settings.
              </span>
            )}
          </div>

          {aiFeedback && (
            <div style={{ padding: '0.9rem', borderRadius: 'var(--radius-sm)', background: 'var(--brand-violet-soft)', whiteSpace: 'pre-wrap', fontSize: '0.92rem' }}>
              <strong style={{ color: 'var(--brand-violet)' }}>AI Coach:</strong>
              {'\n'}
              {aiFeedback}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
