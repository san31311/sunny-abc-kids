export type Language = 'en' | 'ar';

export type TabRoute = 'explore' | 'trace' | 'quiz';

export interface VowelPreview {
  id: 'fatha' | 'kasra' | 'damma';
  mark: string;
  labelEn: string;
  labelAr: string;
  syllable: string;
  speakText: string;
  color: string;
}

export interface LetterItem {
  id: string;
  language: Language;
  /** Displayed on card header (e.g. "Aa" for English, "أ" for Arabic) */
  display: string;
  /** Character used in tracing guide and quiz tiles (e.g. "A" or "أ") */
  traceChar: string;
  /** Lowercase counterpart for English */
  lowercase?: string;
  /** Letter name spoken by TTS */
  speakName: string;
  /** Example word */
  word: string;
  /** Word spoken by TTS (clean without extra marks if needed) */
  speakWord: string;
  /** Friendly emoji illustration */
  emoji: string;
  /** Optional Arabic harakat previews (Fatha, Kasra, Damma) */
  vowels?: VowelPreview[];
  /** Sunny Playground card accent color */
  color: string;
  /** Soft tint background for card */
  tint: string;
}

export interface PersistedState {
  language: Language;
  soundEnabled: boolean;
  slowSpeech: boolean;
  exploredEn: string[];
  exploredAr: string[];
  tracedEn: string[];
  tracedAr: string[];
}
