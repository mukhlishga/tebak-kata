import { ValidWordLanguages } from '@/constants/languages/wordLanguages';
import { Cell, GameState, GameStatus, GameType } from '@/game/logics/gameLogic';
import { getTodayJakartaDateInYyyyDashMmDashDd } from '@/utils/date';
import { getJakartaDateInYyyyDashMmDashDd } from '@/utils/date';
import { DAILY_ID_ANSWER_WORDS } from '@/constants/words/answers/daily/id';
import { DAILY_EN_ANSWER_WORDS } from '@/constants/words/answers/daily/en';
import { GameTypes } from '@/game/logics/gameLogic';

const HISTORY_STORAGE_KEY = 'tebakkata_history';

export interface WordOfTheDayHistory {
  board: Cell[][];
  current_row: number;
  current_col: number;
  game_status: GameStatus;
  game_type: GameType;
  answer: string;
  word_language: ValidWordLanguages;
}

export type HistoryCache = Record<
  ValidWordLanguages,
  Record<string, WordOfTheDayHistory>
>;

function getDefaultLanguageHistory(): Record<string, WordOfTheDayHistory> {
  return {};
}

export function getHistory(): Record<
  ValidWordLanguages,
  Record<string, WordOfTheDayHistory>
> {
  if (typeof window === 'undefined') {
    return {
      id: getDefaultLanguageHistory(),
      en: getDefaultLanguageHistory(),
    };
  }

  try {
    const stored = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);

      if (!parsed.id) {
        parsed.id = getDefaultLanguageHistory();
      }
      if (!parsed.en) {
        parsed.en = getDefaultLanguageHistory();
      }

      return parsed;
    }
  } catch (error) {
    console.error('Error reading history from localStorage:', error);
  }

  return {
    id: getDefaultLanguageHistory(),
    en: getDefaultLanguageHistory(),
  };
}

function saveHistoryData(
  history: Record<ValidWordLanguages, Record<string, WordOfTheDayHistory>>
): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history));
  } catch (error) {
    console.error('Error saving history to localStorage:', error);
  }
}

export function updateGameHistory(gameState: GameState): void {
  if (typeof window === 'undefined') return;

  try {
    const today = getTodayJakartaDateInYyyyDashMmDashDd();
    const history = getHistory();

    const gameHistory: WordOfTheDayHistory = {
      board: gameState.board,
      current_row: gameState.currentRow,
      current_col: gameState.currentCol,
      game_status: gameState.gameStatus,
      game_type: gameState.gameType,
      answer: gameState.answer,
      word_language: gameState.wordLanguage,
    };

    if (!history[gameState.wordLanguage]) {
      history[gameState.wordLanguage] = getDefaultLanguageHistory();
    }

    history[gameState.wordLanguage][today] = gameHistory;
    saveHistoryData(history);
  } catch (error) {
    console.error('Error saving game history to localStorage:', error);
  }
}

export function mockHistoryData(): void {
  if (typeof window === 'undefined') return;

  try {
    resetHistory();
  } catch (error) {
    console.error('Error clear cache:', error);
  }

  try {
    saveHistoryData(mockHistoryCache());
  } catch (error) {
    console.error('Error mocking history:', error);
  }
}

export function getAllWordOfTheDayHistory(
  language: ValidWordLanguages
): Record<string, WordOfTheDayHistory> {
  if (typeof window === 'undefined') {
    return {};
  }

  try {
    const history = getHistory();

    if (!history[language]) {
      return {};
    }

    return history[language];
  } catch (error) {
    console.error(
      'Error reading word of the day history from localStorage:',
      error
    );
    return {};
  }
}

export function resetHistory() {
  if (typeof window === 'undefined') return;

  const history = {
    id: getDefaultLanguageHistory(),
    en: getDefaultLanguageHistory(),
  };
  saveHistoryData(history);
}

export function getWordOfTheDayHistoryByDate(
  language: ValidWordLanguages,
  dateInYyyyMmDd: string
): WordOfTheDayHistory | null {
  if (typeof window === 'undefined') return null;

  try {
    const history = getHistory();

    if (!history[language]) {
      return null;
    }

    const gameHistory = history[language][dateInYyyyMmDd];
    return gameHistory && Object.keys(gameHistory).length > 0
      ? gameHistory
      : null;
  } catch (error) {
    console.error('Error reading game history from localStorage:', error);
    return null;
  }
}

export function getTodayWordOfTheDayHistory(
  language: ValidWordLanguages
): WordOfTheDayHistory | null {
  const todayDateInYyyyMmDd = getTodayJakartaDateInYyyyDashMmDashDd();
  return getWordOfTheDayHistoryByDate(language, todayDateInYyyyMmDd);
}

export function createGameStateFromHistory(
  history: WordOfTheDayHistory
): GameState {
  return {
    board: history.board,
    currentRow: history.current_row,
    currentCol: history.current_col,
    gameStatus: history.game_status,
    gameType: history.game_type,
    answer: history.answer,
    wordLanguage: history.word_language,
  };
}

export function extractUsedLettersFromBoard(board: Cell[][]): {
  [key: string]: Cell['state'];
} {
  const usedLetters: { [key: string]: Cell['state'] } = {};

  for (const row of board) {
    for (const cell of row) {
      if (cell.letter && cell.state !== 'empty' && cell.state !== 'filled') {
        const letter = cell.letter;
        const state = cell.state;

        // Keep the best state for each letter (correct > present > absent)
        if (
          !usedLetters[letter] ||
          state === 'correct' ||
          (state === 'present' && usedLetters[letter] === 'absent')
        ) {
          usedLetters[letter] = state;
        }
      }
    }
  }

  return usedLetters;
}

export const mockHistoryCache = (): HistoryCache => {
  const dayBeforeToday = parseInt(
    process.env.NEXT_PUBLIC_STREAK_DAY_BEFORE_TODAY || '7'
  );
  const dateKeys = Array.from({ length: dayBeforeToday }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (index + 1));
    return getJakartaDateInYyyyDashMmDashDd(date);
  });

  const historyData: HistoryCache = {
    id: {},
    en: {},
  };

  const october1st2025 = new Date('2025-10-01');

  const blankDateIndex = Math.floor(Math.random() * dateKeys.length);

  dateKeys.forEach((dateKey, index) => {
    const currentDate = new Date(dateKey);
    const daysDifference = Math.floor(
      (currentDate.getTime() - october1st2025.getTime()) / (1000 * 60 * 60 * 24)
    );

    if (index === blankDateIndex) {
      return;
    }

    if (daysDifference >= 0 && daysDifference < DAILY_ID_ANSWER_WORDS.length) {
      historyData.id[dateKey] = {
        board: [],
        current_row: Math.floor(Math.random() * 6),
        current_col: 5,
        game_status: Math.random() > 0.5 ? 'won' : 'lost',
        game_type: GameTypes.WORD_OF_THE_DAY,
        answer: DAILY_ID_ANSWER_WORDS[daysDifference],
        word_language: 'id',
      };
    }

    if (daysDifference >= 0 && daysDifference < DAILY_EN_ANSWER_WORDS.length) {
      historyData.en[dateKey] = {
        board: [],
        current_row: Math.floor(Math.random() * 6),
        current_col: 5,
        game_status: Math.random() > 0.5 ? 'won' : 'lost',
        game_type: GameTypes.WORD_OF_THE_DAY,
        answer: DAILY_EN_ANSWER_WORDS[daysDifference],
        word_language: 'en',
      };
    }
  });

  return historyData;
};
