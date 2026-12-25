import * as Speech from 'expo-speech';
import { Language } from '../types';

export interface SpeakOptions {
  language: Language;
  enabled: boolean;
  slow?: boolean;
  pitch?: number;
}

export function stopSpeech() {
  try {
    Speech.stop();
  } catch {
    // No-op if speech isn't available on the current runtime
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
