import { useEffect, useRef, useState } from 'react';
import { Download, Mic, Moon, Sun, Trash2, Upload, Shield, KeyRound, CheckCircle2, AlertCircle } from 'lucide-react';
import type { AppSettings, SpeakUpExport, TextSize, ThemeMode } from '../types';
import { exportAllData, importAllData, wipeAllUserData } from '../utils/storage';
import { describeMediaError } from '../utils/speech';

interface Props {
  settings: AppSettings;
  onUpdateSettings: (next: AppSettings) => void;
  onImported: (data: SpeakUpExport) => void;
  onWiped: () => void;
}

export function SettingsView({ settings, onUpdateSettings, onImported, onWiped }: Props) {
  const [micTesting, setMicTesting] = useState(false);
  const [micLevel, setMicLevel] = useState(0);
  const [micMsg, setMicMsg] = useState<string | null>(null);
  const [importMsg, setImportMsg] = useState<string | null>(null);
  const [confirmWipe, setConfirmWipe] = useState(false);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const stopMicTest = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    audioCtxRef.current?.close().catch(() => {});
    setMicTesting(false);
    setMicLevel(0);
  };

  useEffect(() => {
    return () => stopMicTest();
  }, []);

  const startMicTest = async () => {
    setMicMsg(null);
    if (!navigator.mediaDevices?.getUserMedia) {
      setMicMsg('Microphone API is unavailable in this browser. Text Mode works everywhere.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      onUpdateSettings({ ...settings, micConsentAsked: true });
      const ctx = new AudioContext();
      audioCtxRef.current = ctx;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      setMicTesting(true);

      const tick = () => {
        analyser.getByteFrequencyData(data);
        const avg = data.reduce((s, v) => s + v, 0) / data.length;
        setMicLevel(Math.min(100, Math.round((avg / 90) * 100)));
        rafRef.current = requestAnimationFrame(tick);
      };
      tick();
    } catch (err) {
      setMicMsg(describeMediaError(err));
    }
  };

  const handleExport = () => {
    const data = exportAllData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `speakup-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    const res = importAllData(text);
    if (res.ok) {
      setImportMsg('Progress imported successfully!');
      onImported(res.data);
    } else {
      setImportMsg(res.error);
    }
  };

  const handleWipe = async () => {
    await wipeAllUserData();
    setConfirmWipe(false);
    onWiped();
  };

  return (
    <div className="animate-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div>
        <h1 style={{ margin: '0 0 0.2rem', fontSize: '1.6rem' }}>Settings &amp; Privacy</h1>
        <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
          Customize appearance, test your mic, manage your optional AI key, and control your local data.
        </p>
      </div>

      {/* Appearance: Light / Dark + Text Size */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Appearance &amp; Accessibility</h2>
        <div className="grid-2">
          <div>
            <div style={{ fontWeight: 600, marginBottom: '0.45rem' }}>Theme Mode</div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {(['light', 'dark'] as ThemeMode[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`btn ${settings.theme === t ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => onUpdateSettings({ ...settings, theme: t })}
                >
                  {t === 'light' ? <Sun size={16} /> : <Moon size={16} />}
                  <span style={{ textTransform: 'capitalize' }}>{t} Mode</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <div style={{ fontWeight: 600, marginBottom: '0.45rem' }}>Text Size</div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              {(
                [
                  ['sm', 'Small'],
                  ['md', 'Medium'],
                  ['lg', 'Large'],
                ] as [TextSize, string][]
              ).map(([size, label]) => (
                <button
                  key={size}
                  type="button"
                  className={`btn ${settings.textSize === size ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => onUpdateSettings({ ...settings, textSize: size })}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Mic Test */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <h2 style={{ margin: 0, fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <Mic size={18} color="var(--brand-indigo)" /> Microphone Test
        </h2>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexWrap: 'wrap' }}>
          {!micTesting ? (
            <button type="button" className="btn btn-secondary" onClick={startMicTest}>
              Test Microphone
            </button>
          ) : (
            <button type="button" className="btn btn-danger" onClick={stopMicTest}>
              Stop Mic Test
            </button>
          )}
          <div style={{ flex: 1, minWidth: 120, height: 12, background: 'var(--bg-elevated)', borderRadius: 99, overflow: 'hidden' }}>
            <div
              style={{
                width: `${micLevel}%`,
                height: '100%',
                background: micLevel > 65 ? 'var(--brand-emerald)' : 'var(--brand-indigo)',
                transition: 'width 0.08s linear',
              }}
            />
          </div>
        </div>
        {micMsg && (
          <div style={{ color: 'var(--brand-rose)', fontSize: '0.9rem', display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
            <AlertCircle size={16} /> {micMsg}
          </div>
        )}
      </div>

      {/* Optional AI Key */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
        <h2 style={{ margin: 0, fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <KeyRound size={18} color="var(--brand-violet)" /> Optional AI Coaching Key (Stored Only On-Device)
        </h2>
        <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          Everything basic works 100% without AI. If you want AI roleplay replies or extra coaching, enter your own OpenAI or Gemini API key. It is saved only in your browser&apos;s <code>localStorage</code> and never sent anywhere except the provider you choose.
        </p>
        <div className="grid-2">
          <div>
            <label htmlFor="ai-provider" style={{ display: 'block', fontWeight: 600, marginBottom: '0.3rem' }}>Provider</label>
            <select
              id="ai-provider"
              className="select"
              value={settings.aiProvider}
              onChange={(e) => onUpdateSettings({ ...settings, aiProvider: e.target.value as 'openai' | 'gemini' })}
            >
              <option value="openai">OpenAI (gpt-4o-mini)</option>
              <option value="gemini">Google Gemini (gemini-2.0-flash)</option>
            </select>
          </div>
          <div>
            <label htmlFor="ai-key" style={{ display: 'block', fontWeight: 600, marginBottom: '0.3rem' }}>Your API Key</label>
            <input
              id="ai-key"
              type="password"
              className="input"
              placeholder={settings.aiProvider === 'gemini' ? 'AIza...' : 'sk-...'}
              value={settings.aiApiKey}
              onChange={(e) => onUpdateSettings({ ...settings, aiApiKey: e.target.value })}
            />
          </div>
        </div>
      </div>

      {/* Privacy & Data Controls */}
      <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
        <h2 style={{ margin: 0, fontSize: '1.15rem', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <Shield size={18} color="var(--brand-emerald)" /> Privacy &amp; Your Data
        </h2>
        <ul style={{ margin: 0, paddingLeft: '1.2rem', color: 'var(--text-secondary)', fontSize: '0.92rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
          <li><strong>Local-first:</strong> Your profile, progress, and audio recordings (in IndexedDB) stay on your device. No accounts, logins, or leaderboards.</li>
          <li><strong>Browser Speech Recognition:</strong> When you use Voice Mode with live transcription, your browser&apos;s built-in SpeechRecognition service may send audio to your browser vendor (e.g., Google/Apple/Microsoft) to transcribe speech. Use Text Mode or a browser without cloud speech if you prefer 100% offline.</li>
          <li><strong>Optional AI:</strong> Only your prompt and transcript are sent to OpenAI or Gemini when you click an AI button with your own API key.</li>
        </ul>

        <div style={{ display: 'flex', gap: '0.65rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <button type="button" className="btn btn-secondary" onClick={handleExport}>
            <Download size={16} /> Export Progress (JSON)
          </button>

          <label className="btn btn-secondary" style={{ cursor: 'pointer' }}>
            <Upload size={16} /> Import Progress
            <input
              type="file"
              accept="application/json"
              className="sr-only"
              onChange={(e) => void handleImportFile(e.target.files?.[0])}
            />
          </label>

          {!confirmWipe ? (
            <button type="button" className="btn btn-danger" onClick={() => setConfirmWipe(true)}>
              <Trash2 size={16} /> Delete All Data
            </button>
          ) : (
            <div style={{ display: 'flex', gap: '0.45rem', alignItems: 'center' }}>
              <button type="button" className="btn btn-danger" onClick={() => void handleWipe()}>
                Confirm Delete Everything
              </button>
              <button type="button" className="btn btn-secondary" onClick={() => setConfirmWipe(false)}>
                Cancel
              </button>
            </div>
          )}
        </div>

        {importMsg && (
          <div style={{ fontSize: '0.9rem', color: 'var(--brand-emerald)', display: 'flex', gap: '0.4rem', alignItems: 'center' }}>
            <CheckCircle2 size={16} /> {importMsg}
          </div>
        )}
      </div>
    </div>
  );
}
