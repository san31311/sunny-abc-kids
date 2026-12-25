import { CardPalette } from '../theme/colors';
import { Language, LetterItem, VowelPreview } from '../types';

const pickColor = (idx: number) => CardPalette[idx % CardPalette.length];

const buildVowels = (
  base: string,
  fathaWord: string,
  kasraWord: string,
  dammaWord: string
): VowelPreview[] => [
  {
    id: 'fatha',
    mark: 'ـَ',
    labelEn: 'Fatha',
    labelAr: 'فَتْحَة',
    syllable: `${base}\u064E`,
    speakText: fathaWord,
    color: '#FF7062',
  },
  {
    id: 'kasra',
    mark: 'ـِ',
    labelEn: 'Kasra',
    labelAr: 'كَسْرَة',
    syllable: `${base}\u0650`,
    speakText: kasraWord,
    color: '#4CC9F0',
  },
  {
    id: 'damma',
    mark: 'ـُ',
    labelEn: 'Damma',
    labelAr: 'ضَمَّة',
    syllable: `${base}\u064F`,
    speakText: dammaWord,
    color: '#9B72FF',
  },
];

const RAW_EN: Array<{ char: string; word: string; emoji: string }> = [
  { char: 'A', word: 'Apple', emoji: '🍎' },
  { char: 'B', word: 'Ball', emoji: '⚽' },
  { char: 'C', word: 'Cat', emoji: '🐱' },
  { char: 'D', word: 'Duck', emoji: '🦆' },
  { char: 'E', word: 'Elephant', emoji: '🐘' },
  { char: 'F', word: 'Fish', emoji: '🐟' },
  { char: 'G', word: 'Grapes', emoji: '🍇' },
  { char: 'H', word: 'House', emoji: '🏠' },
  { char: 'I', word: 'Ice Cream', emoji: '🍦' },
  { char: 'J', word: 'Juice', emoji: '🧃' },
  { char: 'K', word: 'Kite', emoji: '🪁' },
  { char: 'L', word: 'Lion', emoji: '🦁' },
  { char: 'M', word: 'Moon', emoji: '🌙' },
  { char: 'N', word: 'Nest', emoji: '🪺' },
  { char: 'O', word: 'Orange', emoji: '🍊' },
  { char: 'P', word: 'Penguin', emoji: '🐧' },
  { char: 'Q', word: 'Queen', emoji: '👑' },
  { char: 'R', word: 'Rainbow', emoji: '🌈' },
  { char: 'S', word: 'Sun', emoji: '☀️' },
  { char: 'T', word: 'Turtle', emoji: '🐢' },
  { char: 'U', word: 'Umbrella', emoji: '☂️' },
  { char: 'V', word: 'Violin', emoji: '🎻' },
  { char: 'W', word: 'Whale', emoji: '🐳' },
  { char: 'X', word: 'Xylophone', emoji: '🎼' },
  { char: 'Y', word: 'Yo-yo', emoji: '🪀' },
  { char: 'Z', word: 'Zebra', emoji: '🦓' },
];

export const ENGLISH_LETTERS: LetterItem[] = RAW_EN.map((item, idx) => {
  const { color, tint } = pickColor(idx);
  const lower = item.char.toLowerCase();
  return {
    id: `en-${item.char}`,
    language: 'en',
    display: `${item.char}${lower}`,
    traceChar: item.char,
    lowercase: lower,
    speakName: item.char,
    word: item.word,
    speakWord: `${item.char}. ${item.word}`,
    emoji: item.emoji,
    color,
    tint,
  };
});

const RAW_AR: Array<{
  char: string;
  name: string;
  word: string;
  emoji: string;
  fatha: string;
  kasra: string;
  damma: string;
}> = [
  { char: 'أ', name: 'أَلِف', word: 'أَسَد', emoji: '🦁', fatha: 'أَ', kasra: 'إِ', damma: 'أُ' },
  { char: 'ب', name: 'بَاء', word: 'بَطَّة', emoji: '🦆', fatha: 'بَ', kasra: 'بِ', damma: 'بُ' },
  { char: 'ت', name: 'تَاء', word: 'تُفَّاح', emoji: '🍎', fatha: 'تَ', kasra: 'تِ', damma: 'تُ' },
  { char: 'ث', name: 'ثَاء', word: 'ثَعْلَب', emoji: '🦊', fatha: 'ثَ', kasra: 'ثِ', damma: 'ثُ' },
  { char: 'ج', name: 'جِيم', word: 'جَمَل', emoji: '🐫', fatha: 'جَ', kasra: 'جِ', damma: 'جُ' },
  { char: 'ح', name: 'حَاء', word: 'حُوت', emoji: '🐳', fatha: 'حَ', kasra: 'حِ', damma: 'حُ' },
  { char: 'خ', name: 'خَاء', word: 'خَرُوف', emoji: '🐑', fatha: 'خَ', kasra: 'خِ', damma: 'خُ' },
  { char: 'د', name: 'دَال', word: 'دُبّ', emoji: '🐻', fatha: 'دَ', kasra: 'دِ', damma: 'دُ' },
  { char: 'ذ', name: 'ذَال', word: 'ذُرَة', emoji: '🌽', fatha: 'ذَ', kasra: 'ذِ', damma: 'ذُ' },
  { char: 'ر', name: 'رَاء', word: 'رُمَّان', emoji: '🫐', fatha: 'رَ', kasra: 'رِ', damma: 'رُ' },
  { char: 'ز', name: 'زَاي', word: 'زَرَافَة', emoji: '🦒', fatha: 'زَ', kasra: 'زِ', damma: 'زُ' },
  { char: 'س', name: 'سِين', word: 'سَمَكَة', emoji: '🐟', fatha: 'سَ', kasra: 'سِ', damma: 'سُ' },
  { char: 'ش', name: 'شِين', word: 'شَمْس', emoji: '☀️', fatha: 'شَ', kasra: 'شِ', damma: 'شُ' },
  { char: 'ص', name: 'صَاد', word: 'صَقْر', emoji: '🦅', fatha: 'صَ', kasra: 'صِ', damma: 'صُ' },
  { char: 'ض', name: 'ضَاد', word: 'ضِفْدَع', emoji: '🐸', fatha: 'ضَ', kasra: 'ضِ', damma: 'ضُ' },
  { char: 'ط', name: 'طَاء', word: 'طَائِر', emoji: '🐦', fatha: 'طَ', kasra: 'طِ', damma: 'طُ' },
  { char: 'ظ', name: 'ظَاء', word: 'ظَرْف', emoji: '✉️', fatha: 'ظَ', kasra: 'ظِ', damma: 'ظُ' },
  { char: 'ع', name: 'عَيْن', word: 'عِنَب', emoji: '🍇', fatha: 'عَ', kasra: 'عِ', damma: 'عُ' },
  { char: 'غ', name: 'غَيْن', word: 'غَزَال', emoji: '🦌', fatha: 'غَ', kasra: 'غِ', damma: 'غُ' },
  { char: 'ف', name: 'فَاء', word: 'فِيل', emoji: '🐘', fatha: 'فَ', kasra: 'فِ', damma: 'فُ' },
  { char: 'ق', name: 'قَاف', word: 'قَمَر', emoji: '🌙', fatha: 'قَ', kasra: 'قِ', damma: 'قُ' },
  { char: 'ك', name: 'كَاف', word: 'كُرَة', emoji: '⚽', fatha: 'كَ', kasra: 'كِ', damma: 'كُ' },
  { char: 'ل', name: 'لَام', word: 'لَيْمُون', emoji: '🍋', fatha: 'لَ', kasra: 'لِ', damma: 'لُ' },
  { char: 'م', name: 'مِيم', word: 'مَوْز', emoji: '🍌', fatha: 'مَ', kasra: 'مِ', damma: 'مُ' },
  { char: 'ن', name: 'نُون', word: 'نَجْمَة', emoji: '⭐', fatha: 'نَ', kasra: 'نِ', damma: 'نُ' },
  { char: 'ه', name: 'هَاء', word: 'هِلَال', emoji: '🌙', fatha: 'هَ', kasra: 'هِ', damma: 'هُ' },
  { char: 'و', name: 'وَاو', word: 'وَرْدَة', emoji: '🌹', fatha: 'وَ', kasra: 'وِ', damma: 'وُ' },
  { char: 'ي', name: 'يَاء', word: 'يَد', emoji: '✋', fatha: 'يَ', kasra: 'يِ', damma: 'يُ' },
];

export const ARABIC_LETTERS: LetterItem[] = RAW_AR.map((item, idx) => {
  const { color, tint } = pickColor(idx);
  return {
    id: `ar-${item.char}`,
    language: 'ar',
    display: item.char,
    traceChar: item.char,
    speakName: item.name,
    word: item.word,
    speakWord: `${item.name}، ${item.word}`,
    emoji: item.emoji,
    vowels: buildVowels(item.char, item.fatha, item.kasra, item.damma),
    color,
    tint,
  };
});

export function getLettersByLanguage(language: Language): LetterItem[] {
  return language === 'ar' ? ARABIC_LETTERS : ENGLISH_LETTERS;
}

export const UI_STRINGS = {
  en: {
    appTitle: 'Sunny ABC',
    tabExplore: 'Explore',
    tabTrace: 'Trace',
    tabQuiz: 'Quiz',
    exploreSubtitle: 'Tap a letter to hear & learn!',
    hearLetter: 'Hear It',
    vowelsTitle: 'Vowel Sounds',
    traceThis: 'Trace It',
    traceTitle: 'Trace the Letter',
    traceHint: 'Draw over the big letter with your finger!',
    clear: 'Clear',
    undo: 'Undo',
    done: 'Yay! Done',
    tracedPraise: 'Great job! You traced',
    quizTitle: 'Find the Letter!',
    listenAgain: 'Tap to Listen',
    quizRight: 'Awesome! That is',
    quizTryAgain: 'Almost! Try again!',
    nextQuestion: 'Next Letter',
    holdSettings: 'Hold for Settings',
    settingsTitle: 'Parent Settings',
    soundLabel: 'Sound Effects & Voice',
    slowSpeechLabel: 'Slower Voice for Toddlers',
    progressLabel: 'Learning Progress',
    englishProgress: 'English Letters',
    arabicProgress: 'Arabic Letters',
    resetProgress: 'Reset Progress',
    resetDone: 'Progress cleared!',
    close: 'Close',
    explored: 'Explored',
    traced: 'Traced',
    quizFindPrompt: 'Find the letter',
  },
  ar: {
    appTitle: 'حروفي',
    tabExplore: 'تعلّم',
    tabTrace: 'ارسم',
    tabQuiz: 'العب',
    exploreSubtitle: 'اضغط على الحرف لتسمعه!',
    hearLetter: 'اسمع',
    vowelsTitle: 'الحركات',
    traceThis: 'ارسمه',
    traceTitle: 'ارسم الحرف',
    traceHint: 'اتبع الحرف الكبير بإصبعك!',
    clear: 'مسح',
    undo: 'تراجع',
    done: 'أحسنت!',
    tracedPraise: 'رائع! رسمت حرف',
    quizTitle: 'أين الحرف؟',
    listenAgain: 'اسمع الصوت',
    quizRight: 'ممتاز! هذا حرف',
    quizTryAgain: 'حاول مرة أخرى!',
    nextQuestion: 'الحرف التالي',
    holdSettings: 'اضغط مطوّلاً للإعدادات',
    settingsTitle: 'إعدادات الأهل',
    soundLabel: 'الصوت والنطق',
    slowSpeechLabel: 'نطق أبطأ للصغار',
    progressLabel: 'التقدّم',
    englishProgress: 'الحروف الإنجليزية',
    arabicProgress: 'الحروف العربية',
    resetProgress: 'إعادة التقدّم',
    resetDone: 'تم مسح التقدّم!',
    close: 'إغلاق',
    explored: 'تعلّم',
    traced: 'رسم',
    quizFindPrompt: 'أين حرف',
  },
} as const;
