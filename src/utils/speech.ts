export const FILLER_WORDS = ['um', 'uh', 'er', 'ah', 'like', 'basically', 'literally', 'actually', 'you know'];

export interface SpeechSupport {
  hasMic: boolean;
  hasMediaRecorder: boolean;
  hasSpeechRecognition: boolean;
  hasSpeechSynthesis: boolean;
}

export function getSpeechSupport(): SpeechSupport {
  const hasWindow = typeof window !== 'undefined';
  const nav = typeof navigator !== 'undefined' ? navigator : undefined;
  const SpeechRec = hasWindow
    ? (window as unknown as Record<string, unknown>).SpeechRecognition ||
      (window as unknown as Record<string, unknown>).webkitSpeechRecognition
    : undefined;

  return {
    hasMic: Boolean(nav?.mediaDevices?.getUserMedia),
    hasMediaRecorder: typeof MediaRecorder !== 'undefined',
    hasSpeechRecognition: Boolean(SpeechRec),
    hasSpeechSynthesis: hasWindow && 'speechSynthesis' in window,
  };
}

export function analyzeTranscript(transcript: string, durationSec: number): {
  wordCount: number;
  wpm: number;
  fillerCount: number;
  fillersFound: Record<string, number>;
  doneWell: string;
  toFix: string;
} {
  const cleaned = transcript.trim();
  const words = cleaned ? cleaned.split(/\s+/).filter(Boolean) : [];
  const wordCount = words.length;
  const minutes = Math.max(durationSec / 60, 0.15);
  const wpm = wordCount > 0 ? Math.round(wordCount / minutes) : 0;

  const lower = ` ${cleaned.toLowerCase()} `;
  const fillersFound: Record<string, number> = {};
  let fillerCount = 0;

  for (const filler of FILLER_WORDS) {
    const escaped = filler.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'gi');
    const matches = lower.match(regex);
    if (matches && matches.length > 0) {
      fillersFound[filler] = matches.length;
      fillerCount += matches.length;
    }
  }

  // Measurable feedback: one thing done well + one thing to fix
  let doneWell = 'You completed the practice session and stayed engaged.';
  let toFix = 'Try speaking a bit longer so we can measure your pacing more accurately.';

  if (wordCount === 0) {
    doneWell = 'You recorded your attempt — great habit for building vocal awareness.';
    toFix = 'No transcript was captured. If speech recognition is unavailable in your browser, try typing a summary or checking mic permissions.';
    return { wordCount, wpm, fillerCount, fillersFound, doneWell, toFix };
  }

  if (wpm >= 110 && wpm <= 155) {
    doneWell = `Steady, natural speaking pace (${wpm} WPM) — easy for listeners to follow.`;
  } else if (fillerCount === 0 && wordCount >= 15) {
    doneWell = 'Zero filler words detected! Your phrasing sounded crisp and intentional.';
  } else if (wordCount >= 40) {
    doneWell = `Strong elaboration with ${wordCount} words in ${durationSec}s.`;
  }

  if (fillerCount >= 3) {
    const topFiller = Object.entries(fillersFound).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'um';
    toFix = `Detected ${fillerCount} filler words (especially "${topFiller}"). Pause silently for 1 second instead of filling the gap.`;
  } else if (wpm > 165) {
    toFix = `Your pace was fast (${wpm} WPM). Pause after key sentences to let your main point land.`;
  } else if (wpm > 0 && wpm < 95 && wordCount >= 10) {
    toFix = `Your pace was quite slow (${wpm} WPM). Try linking short phrases smoothly while keeping pauses deliberate.`;
  } else if (wordCount < 25) {
    toFix = 'Expand your answer with a concrete example (Point → Reason → Example → Point).';
  } else {
    toFix = 'Next round, vary your vocal emphasis on the most important takeaway sentence.';
  }

  return { wordCount, wpm, fillerCount, fillersFound, doneWell, toFix };
}

export function describeMediaError(err: unknown): string {
  const name = err instanceof Error ? err.name : '';
  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return 'Microphone or camera permission was denied. You can allow access in your browser address bar, or switch to Text Mode below.';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return 'No microphone or camera was found on this device. You can still complete every exercise using Text Mode below.';
  }
  if (name === 'NotReadableError') {
    return 'Your microphone or camera is currently in use by another app. Close the other app or use Text Mode.';
  }
  return 'Could not start audio recording on this browser. You can switch to Text Mode anytime.';
}

export interface SpeechRecController {
  start: () => void;
  stop: () => void;
}

export function createSpeechRecognition(
  onTranscript: (text: string, isFinal: boolean) => void,
  onError: (msg: string) => void
): SpeechRecController | null {
  if (typeof window === 'undefined') return null;
  const SpeechRecCtor =
    (window as unknown as { SpeechRecognition?: new () => unknown }).SpeechRecognition ||
    (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition;
  if (!SpeechRecCtor) return null;

  try {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const rec = new (SpeechRecCtor as any)();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = 'en-US';

    let finalText = '';

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    rec.onresult = (event: any) => {
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const res = event.results[i];
        const part = res[0]?.transcript ?? '';
        if (res.isFinal) {
          finalText += `${part} `;
        } else {
          interim += part;
        }
      }
      onTranscript((finalText + interim).trim(), interim.length === 0);
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    rec.onerror = (e: any) => {
      if (e?.error === 'no-speech') return;
      if (e?.error === 'not-allowed') {
        onError('Speech recognition permission was blocked. Your audio is still recorded locally, or you can use Text Mode.');
      } else if (e?.error === 'network') {
        onError('Browser speech recognition needs an internet connection. Your audio is still saved offline, or type your response.');
      }
    };

    return {
      start: () => {
        try {
          rec.start();
        } catch {
          // already started
        }
      },
      stop: () => {
        try {
          rec.stop();
        } catch {
          // already stopped
        }
      },
    };
  } catch {
    return null;
  }
}
