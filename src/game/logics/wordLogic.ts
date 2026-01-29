import { RANDOM_ID_ANSWER_WORDS } from '@/constants/words/answers/random/id';
import { RANDOM_EN_ANSWER_WORDS } from '@/constants/words/answers/random/en';
import { ID_WORDS } from '@/constants/words/dictionaries/id';
import { EN_WORDS } from '@/constants/words/dictionaries/en';
import { availableWordLanguages } from '@/constants/languages/wordLanguages';
import { DAILY_ID_ANSWER_WORDS } from '@/constants/words/answers/daily/id';
import { DAILY_EN_ANSWER_WORDS } from '@/constants/words/answers/daily/en';
import { getTodayJakartaDateRaw } from '@/utils/date';
import { INAPPROPRIATE_WORDS } from '@/constants/words/inappopriate';

const CUSTOM_WORDS_STORAGE_KEY = 'tebakkata_custom_words';

interface StoredCustomWord {
  word: string;
  clue: string;
}

function getCustomWordsFromStorage(): Record<string, StoredCustomWord> {
  if (typeof window === 'undefined') {
    return {};
  }

  try {
    const stored = localStorage.getItem(CUSTOM_WORDS_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.error('Error reading custom words from localStorage:', error);
  }

  return {};
}

function saveCustomWordToStorage(id: string, word: string, clue: string): void {
  if (typeof window === 'undefined') return;

  try {
    const customWords = getCustomWordsFromStorage();
    customWords[id] = { word, clue };
    localStorage.setItem(CUSTOM_WORDS_STORAGE_KEY, JSON.stringify(customWords));
  } catch (error) {
    console.error('Error saving custom word to localStorage:', error);
  }
}

export function isValidWord(word: string, language: string): boolean {
  if (!word || typeof word !== 'string' || word.length != 5) return false;

  if (language === availableWordLanguages.id.code) {
    return ID_WORDS.includes(word);
  }
  return EN_WORDS.includes(word);
}

export function isInappropriateWord(word: string): boolean {
  return INAPPROPRIATE_WORDS.includes(word);
}

export function isInappropriateSentence(sentence: string): {
  isInappropriate: boolean;
  detectedWords: string[];
} {
  const upperSentence = sentence.toUpperCase();
  const words = upperSentence.split(/\s+/);

  const detectedWords = INAPPROPRIATE_WORDS.filter(inappropriateWord =>
    words.includes(inappropriateWord)
  );

  return {
    isInappropriate: detectedWords.length > 0,
    detectedWords,
  };
}

export function isInappropriateSentenceStrict(sentence: string): {
  isInappropriate: boolean;
  detectedWords: string[];
} {
  const upperSentence = sentence.toUpperCase();

  const detectedWords = INAPPROPRIATE_WORDS.filter(inappropriateWord =>
    upperSentence.includes(inappropriateWord)
  );

  return {
    isInappropriate: detectedWords.length > 0,
    detectedWords,
  };
}

export function getTodayWord(language: string): string {
  const availableAnswerWords =
    language === availableWordLanguages.id.code
      ? DAILY_ID_ANSWER_WORDS
      : DAILY_EN_ANSWER_WORDS;

  const defaultStartDateString =
    process.env.NEXT_PUBLIC_GAME_START_DATE || '2025-10-01';

  let startDate: Date;
  try {
    if (
      defaultStartDateString.includes('T') ||
      defaultStartDateString.includes('+')
    ) {
      startDate = new Date(defaultStartDateString);
    } else {
      const jakartaStartString = `${defaultStartDateString}T00:00:00+07:00`;
      startDate = new Date(jakartaStartString);
    }
  } catch (error) {
    console.error('Invalid start date format in environment variable:', error);
    startDate = new Date('2025-10-01T00:00:00+07:00');
  }

  if (isNaN(startDate.getTime())) {
    startDate = new Date('2025-10-01T00:00:00+07:00');
  }

  const currentJakarta = getTodayJakartaDateRaw();
  const daysDiff = Math.floor(
    (currentJakarta.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
  );
  const wordIndex = Math.max(0, daysDiff) % availableAnswerWords.length;

  const todayWord = availableAnswerWords[wordIndex].toUpperCase();
  if (isValidWord(todayWord, language)) {
    return todayWord;
  }

  return process.env.NEXT_PUBLIC_DEFAULT_ANSWER || 'FINAL';
}

export function getRandomWord(language: string): string {
  const availableWords =
    language === availableWordLanguages.id.code
      ? RANDOM_ID_ANSWER_WORDS
      : RANDOM_EN_ANSWER_WORDS;

  const array = new Uint32Array(1);
  crypto.getRandomValues(array);
  const randomIndex = array[0] % availableWords.length;
  const answerWord = availableWords[randomIndex].toUpperCase();

  if (isValidWord(answerWord, language)) {
    return answerWord;
  }

  return process.env.NEXT_PUBLIC_DEFAULT_ANSWER || 'FINAL';
}

export async function getCustomWord(id: string): Promise<string> {
  const customWords = getCustomWordsFromStorage();
  const customWord = customWords[id];
  
  if (customWord && customWord.word.trim() !== '') {
    return customWord.word.toUpperCase();
  }
  
  return process.env.NEXT_PUBLIC_DEFAULT_ANSWER || 'FINAL';
}

export async function createCustomWord(word: string, clue: string): Promise<string> {
  const id = generateRandomId();
  saveCustomWordToStorage(id, word.toUpperCase(), clue);
  return id;
}

export async function getCustomWordById(id: string): Promise<{ word: string; clue: string; id: string } | null> {
  const customWords = getCustomWordsFromStorage();
  const customWord = customWords[id];
  
  if (customWord && customWord.word.trim() !== '') {
    return {
      id,
      word: customWord.word.toUpperCase(),
      clue: customWord.clue,
    };
  }
  
  return null;
}

function generateRandomId(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let result = '';
  for (let i = 0; i < 5; i++) {
    const array = new Uint32Array(1);
    crypto.getRandomValues(array);
    result += chars[array[0] % chars.length];
  }
  return result;
}
