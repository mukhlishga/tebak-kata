import { ValidWordLanguages } from '@/constants/languages/wordLanguages';

export type CellState = 'empty' | 'filled' | 'correct' | 'present' | 'absent';
export type GameStatus = 'play' | 'won' | 'lost';
export type GameType = 'word_of_the_day' | 'random_word' | 'custom_word';

export enum GameTypes {
  WORD_OF_THE_DAY = 'word_of_the_day',
  RANDOM_WORD = 'random_word',
  CUSTOM_WORD = 'custom_word',
}

export enum GameStatuses {
  PLAY = 'play',
  WON = 'won',
  LOST = 'lost',
}

export interface CustomWord {
  id: string;
  word: string;
  clue: string;
}

export interface Cell {
  letter: string;
  state: CellState;
}

export interface GameState {
  board: Cell[][];
  currentRow: number;
  currentCol: number;
  gameStatus: GameStatus;
  gameType: GameType;
  answer: string;
  wordLanguage: ValidWordLanguages;
}

export function createGameState(
  answer: string,
  language: ValidWordLanguages,
  status: GameStatus,
  type: GameType
): GameState {
  return {
    board: Array(6)
      .fill(null)
      .map(() =>
        Array(5)
          .fill(null)
          .map(() => ({ letter: '', state: 'empty' as CellState }))
      ),
    currentRow: 0,
    currentCol: 0,
    gameStatus: status,
    gameType: type,
    wordLanguage: language,
    answer: answer.toUpperCase(),
  };
}

export function checkGuess(guess: string, answer: string): CellState[] {
  const result: CellState[] = new Array(5).fill('absent');
  const targetLetters = answer.split('');
  const guessLetters = guess.split('');

  // First pass: mark correct positions
  for (let i = 0; i < 5; i++) {
    if (guessLetters[i] === targetLetters[i]) {
      result[i] = 'correct';
      targetLetters[i] = ''; // Mark as used
      guessLetters[i] = ''; // Mark as processed
    }
  }

  // Second pass: mark present letters
  for (let i = 0; i < 5; i++) {
    if (guessLetters[i] && targetLetters.includes(guessLetters[i])) {
      result[i] = 'present';
      const targetIndex = targetLetters.indexOf(guessLetters[i]);
      targetLetters[targetIndex] = ''; // Mark as used
    }
  }

  return result;
}
