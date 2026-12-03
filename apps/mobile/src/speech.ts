import { Platform } from 'react-native';
import { requireOptionalNativeModule } from 'expo';
import type { ExpoSpeechRecognitionModule as SpeechModule } from 'expo-speech-recognition';

/**
 * Speech for Redirect (brief V-1, V-7; handoff T16), through expo-speech-recognition
 * (README of the installed 58.0.1 read 2026-11-15).
 *
 * - **On the device only (V-1, N-3):** `requiresOnDeviceRecognition`. A phone that
 *   cannot recognise on the device gets "noOnDevice"; nothing falls back to Apple's
 *   servers.
 * - **Held, not timed:** `continuous` keeps listening through pauses until the key is
 *   let go (`stop`), which then gives the final result. On iOS the result is the whole
 *   transcript so far, not a segment.
 * - **Hint phrases (V-7):** the session's names from the PC, as `contextualStrings`.
 * - **The audio session:** listening sets it to playAndRecord, and the library never
 *   hands it back. After each listen it goes back to `ambient` (mixed with other apps,
 *   as the key sound is, handoff T11) and is let go, so music paused by listening plays
 *   again.
 * - **The web** sends audio to the browser maker's servers, which V-1 rules out, so it
 *   has no voice. `?fakevoice` in the address gives a stand-in that "hears" a fixed
 *   sentence, for testing the island's flow in a browser.
 */

export type SpeechProblem =
  /** No recogniser in this build, or on the web. */
  | 'unavailable'
  /** This phone or language cannot recognise speech on the device. */
  | 'noOnDevice'
  /** Microphone or speech recognition was refused. */
  | 'notAllowed'
  /** The permission prompt is showing; nothing is listening. */
  | 'asking'
  | 'noSpeech'
  /** A call, Siri or an alarm took the audio. */
  | 'interrupted'
  | 'failed';

export interface ListenHandlers {
  /** The words so far, replacing what came before. */
  onText(text: string): void;
  /** Always called once, last. `text` is the final transcript ('' if none). */
  onEnd(text: string, problem: SpeechProblem | null): void;
}

export interface Listening {
  /** Let go of the key: finish and give the final result. */
  stop(): void;
  /** Throw it away: no result. */
  abort(): void;
}

const LANG = 'en-US';
/** Apple's guidance, kept in the brief (V-7). */
const MAX_HINTS = 100;

const web = Platform.OS === 'web' && typeof window !== 'undefined';
const fakeVoice = web && new URLSearchParams(window.location.search).has('fakevoice');

function nativeModule(): typeof SpeechModule | null {
  if (Platform.OS === 'web' || !requireOptionalNativeModule('ExpoSpeechRecognition')) return null;
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  return (require('expo-speech-recognition') as typeof import('expo-speech-recognition')).ExpoSpeechRecognitionModule;
}

const speech = nativeModule();

interface Current {
  handlers: ListenHandlers;
  text: string;
  problem: SpeechProblem | null;
}
let current: Current | null = null;
let granted = false;

function restoreAudio() {
  if (!speech || Platform.OS !== 'ios') return;
  try {
    speech.setCategoryIOS({ category: 'ambient', categoryOptions: ['mixWithOthers'], mode: 'default' });
    speech.setAudioSessionActiveIOS(false, { notifyOthersOnDeactivation: true });
  } catch {
    // The key sound plays through system sounds, which work either way.
  }
}

function problemFor(code: string): SpeechProblem | null {
  switch (code) {
    case 'aborted':
      return null;
    case 'no-speech':
    case 'speech-timeout':
      return 'noSpeech';
    case 'not-allowed':
      return 'notAllowed';
    case 'interrupted':
      return 'interrupted';
    case 'language-not-supported':
    case 'service-not-allowed':
      return 'noOnDevice';
    default:
      return 'failed';
  }
}

if (speech) {
  speech.addListener('result', (e) => {
    if (!current) return;
    current.text = e.results[0]?.transcript ?? current.text;
    current.handlers.onText(current.text);
  });
  speech.addListener('error', (e) => {
    if (current && !current.problem) current.problem = problemFor(e.error);
  });
  speech.addListener('end', () => {
    const ended = current;
    current = null;
    restoreAudio();
    if (ended) ended.handlers.onEnd(ended.text.trim(), ended.text.trim() ? null : ended.problem ?? 'noSpeech');
  });
  void speech
    .getPermissionsAsync()
    .then((p) => (granted = p.granted))
    .catch(() => {});
}

/** Starts listening, or says why it cannot. The first hold asks for permission and does not listen. */
export function listen(hints: string[], handlers: ListenHandlers): Listening | SpeechProblem {
  if (fakeVoice) return fakeListen(handlers);
  if (!speech) return 'unavailable';
  if (!granted) {
    void speech
      .requestPermissionsAsync()
      .then((p) => (granted = p.granted))
      .catch(() => {});
    return 'asking';
  }
  if (!speech.supportsOnDeviceRecognition()) return 'noOnDevice';
  // A listen that never ended (should not happen) is replaced.
  if (current) speech.abort();
  current = { handlers, text: '', problem: null };
  const mine = current;
  try {
    speech.start({
      lang: LANG,
      interimResults: true,
      continuous: true,
      requiresOnDeviceRecognition: true,
      addsPunctuation: true,
      iosTaskHint: 'dictation',
      maxAlternatives: 1,
      contextualStrings: hints.slice(0, MAX_HINTS),
    });
  } catch {
    current = null;
    restoreAudio();
    return 'failed';
  }
  return {
    stop: () => {
      if (current === mine) speech.stop();
    },
    abort: () => {
      if (current !== mine) return;
      // abort sends "aborted" then "end"; nothing should reach the island.
      mine.handlers = { onText: () => {}, onEnd: () => {} };
      speech.abort();
    },
  };
}

const FAKE = 'Use the staging database instead, and keep the migration in a separate commit.';

/** The web's stand-in (`?fakevoice`): a word every 190 ms, as the demo does. */
function fakeListen(handlers: ListenHandlers): Listening {
  const words = FAKE.split(' ');
  let heard = 0;
  let done = false;
  const timer = setInterval(() => {
    if (heard < words.length) handlers.onText(words.slice(0, ++heard).join(' '));
  }, 190);
  const end = (keep: boolean) => {
    if (done) return;
    done = true;
    clearInterval(timer);
    // The real recogniser gives its final result a moment after the key is let go.
    setTimeout(() => {
      const text = words.slice(0, heard).join(' ');
      if (keep) handlers.onEnd(text, text ? null : 'noSpeech');
    }, 250);
  };
  return { stop: () => end(true), abort: () => end(false) };
}
