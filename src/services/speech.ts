import { AudioPlayer, createAudioPlayer, setAudioModeAsync } from 'expo-audio';
import * as Speech from 'expo-speech';
import { AUDIO_CLIPS } from '../data/audioClips';
import { Language, LetterItem, VowelPreview } from '../types';

export interface SpeakOptions {
  language: Language;
  enabled: boolean;
  slow?: boolean;
  pitch?: number;
}

const AR_ORDER = 'أبتثجحخدذرزسشصضطظعغفقكلمنهوي';

let activePlayer: AudioPlayer | null = null;
let playbackToken = 0;
let audioModeReady = false;

async function ensureAudioMode() {
  if (audioModeReady) return;
  try {
    await setAudioModeAsync({
      playsInSilentMode: true,
    });
    audioModeReady = true;
  } catch {
    // Safe no-op on runtimes where audio mode config isn't needed
  }
}

export function getLetterClipId(letter: LetterItem): string {
  if (letter.language === 'en') {
    return `en_letter_${letter.traceChar.toLowerCase()}`;
  }
  const idx = AR_ORDER.indexOf(letter.traceChar);
  return `ar_letter_${String(Math.max(0, idx)).padStart(2, '0')}`;
}

export function getLetterWordClipId(letter: LetterItem): string {
  if (letter.language === 'en') {
    return `en_word_${letter.traceChar.toLowerCase()}`;
  }
  const idx = AR_ORDER.indexOf(letter.traceChar);
  return `ar_word_${String(Math.max(0, idx)).padStart(2, '0')}`;
}

export function getVowelClipId(letter: LetterItem, vowel: VowelPreview): string {
  const idx = AR_ORDER.indexOf(letter.traceChar);
  return `ar_vowel_${String(Math.max(0, idx)).padStart(2, '0')}_${vowel.id}`;
}

export function getPhraseClipId(
  language: Language,
  phrase: 'quiz_find' | 'quiz_right' | 'quiz_try' | 'trace_praise'
): string {
  return `${language}_${phrase}`;
}

function disposePlayer() {
  if (activePlayer) {
    try {
      activePlayer.pause();
      activePlayer.remove();
    } catch {
      // Ignore cleanup errors
    }
    activePlayer = null;
  }
}

export function stopSpeech() {
  playbackToken += 1;
  disposePlayer();
  try {
    Speech.stop();
  } catch {
    // No-op if speech isn't available on the current runtime
  }
}

function playSingleClip(
  clipId: string,
  rate: number,
  token: number
): Promise<boolean> {
  const source = AUDIO_CLIPS[clipId];
  if (!source) return Promise.resolve(false);

  return new Promise((resolve) => {
    if (token !== playbackToken) {
      resolve(false);
      return;
    }

    try {
      disposePlayer();
      const player = createAudioPlayer(source);
      activePlayer = player;
      try {
        player.playbackRate = rate;
      } catch {
        // Use default rate if playbackRate isn't supported on this runtime
      }

      let settled = false;
      let timeoutHandle: ReturnType<typeof setTimeout> | null = null;

      const finish = (ok: boolean) => {
        if (settled) return;
        settled = true;
        if (timeoutHandle) clearTimeout(timeoutHandle);
        try {
          sub.remove();
        } catch {
          // Ignore
        }
        if (activePlayer === player) {
          disposePlayer();
        }
        resolve(ok);
      };

      const sub = player.addListener('playbackStatusUpdate', (status) => {
        if (token !== playbackToken) {
          finish(false);
          return;
        }
        if (status.didJustFinish) {
          finish(true);
        }
      });

      // Safety timeout so a missed finish event never stalls a sequence
      timeoutHandle = setTimeout(() => finish(true), 5000);
      player.play();
    } catch {
      resolve(false);
    }
  });
}

export async function playClips(
  clipIds: string[],
  options: SpeakOptions,
  fallbackText?: string
) {
  if (!options.enabled || clipIds.length === 0) return;

  stopSpeech();
  const token = playbackToken;
  const rate = options.slow ? 0.9 : 1.02;

  await ensureAudioMode();

  let playedAny = false;
  for (const id of clipIds) {
    if (token !== playbackToken) return;
    const ok = await playSingleClip(id, rate, token);
    if (ok) {
      playedAny = true;
    } else if (!playedAny && fallbackText) {
      speakText(fallbackText, options);
      return;
    }
  }
}

export function speakText(text: string, options: SpeakOptions) {
  if (!options.enabled || !text) return;
  try {
    Speech.stop();
    Speech.speak(text, {
      language: options.language === 'ar' ? 'ar-SA' : 'en-US',
      rate: options.slow ? 0.65 : 0.82,
      pitch: options.pitch ?? 1.08,
    });
  } catch {
    // Gracefully ignore speech errors on unsupported simulators/browsers
  }
}
