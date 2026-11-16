import { useCallback, useEffect, useRef, useState } from 'react';

/* ────────────────────────────────────────────────────────────────────
 * Voice input.
 *
 * This is the platform's own speech recognition (the Web Speech API), not a
 * VISTA service: audio is handled by the browser or OS layer the shell runs
 * on, and VISTA only ever receives the finished text. Where that API is not
 * present — which includes some packaged Chromium builds — `supported` is
 * false and the microphone control is not rendered at all, rather than
 * offering a button that does nothing.
 * ──────────────────────────────────────────────────────────────────── */

interface RecognitionAlternative {
  transcript: string;
}
interface RecognitionResult {
  0: RecognitionAlternative;
  isFinal: boolean;
  length: number;
}
interface RecognitionEvent {
  resultIndex: number;
  results: { length: number; [index: number]: RecognitionResult };
}
interface RecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: RecognitionEvent) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
}
type RecognitionCtor = new () => RecognitionLike;

function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const scope = window as unknown as Record<string, RecognitionCtor | undefined>;
  return scope.SpeechRecognition ?? scope.webkitSpeechRecognition ?? null;
}

export interface Dictation {
  supported: boolean;
  listening: boolean;
  /** Set when the platform refused — most often microphone permission. */
  error: string | null;
  toggle: () => void;
  stop: () => void;
}

export function useDictation(onTranscript: (text: string) => void): Dictation {
  const [supported] = useState(() => recognitionCtor() !== null);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const engine = useRef<RecognitionLike | null>(null);
  const sink = useRef(onTranscript);
  sink.current = onTranscript;

  const stop = useCallback(() => {
    engine.current?.stop();
    setListening(false);
  }, []);

  useEffect(
    () => () => {
      engine.current?.abort();
      engine.current = null;
    },
    [],
  );

  const toggle = useCallback(() => {
    if (listening) {
      stop();
      return;
    }
    const Ctor = recognitionCtor();
    if (!Ctor) return;

    try {
      const engineInstance = new Ctor();
      engineInstance.lang = navigator.language || 'en-US';
      engineInstance.continuous = false;
      engineInstance.interimResults = true;

      engineInstance.onresult = (event) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i += 1) {
          transcript += event.results[i][0].transcript;
        }
        if (transcript.trim()) sink.current(transcript.trim());
      };
      engineInstance.onerror = (event) => {
        setError(
          event.error === 'not-allowed'
            ? 'Microphone access was denied for this window.'
            : 'Speech recognition is unavailable here.',
        );
        setListening(false);
      };
      engineInstance.onend = () => setListening(false);

      engine.current = engineInstance;
      setError(null);
      engineInstance.start();
      setListening(true);
    } catch {
      setError('Speech recognition could not start.');
      setListening(false);
    }
  }, [listening, stop]);

  return { supported, listening, error, toggle, stop };
}
