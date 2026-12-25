import AsyncStorage from '@react-native-async-storage/async-storage';
import { PersistedState } from '../types';

const STORAGE_KEY = 'sunny_abc_state_v1';

export const DEFAULT_STATE: PersistedState = {
  language: 'en',
  soundEnabled: true,
  slowSpeech: true,
  exploredEn: [],
  exploredAr: [],
  tracedEn: [],
  tracedAr: [],
};

export async function loadPersistedState(): Promise<PersistedState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      language: parsed.language === 'ar' ? 'ar' : 'en',
      soundEnabled: typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      slowSpeech: typeof parsed.slowSpeech === 'boolean' ? parsed.slowSpeech : true,
      exploredEn: Array.isArray(parsed.exploredEn) ? parsed.exploredEn : [],
      exploredAr: Array.isArray(parsed.exploredAr) ? parsed.exploredAr : [],
      tracedEn: Array.isArray(parsed.tracedEn) ? parsed.tracedEn : [],
      tracedAr: Array.isArray(parsed.tracedAr) ? parsed.tracedAr : [],
    };
  } catch {
    return DEFAULT_STATE;
  }
}

export async function savePersistedState(state: PersistedState): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage write errors in MVP
  }
}
