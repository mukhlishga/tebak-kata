import { ValidWordLanguages } from '@/constants/languages/wordLanguages';
import { UserData } from '@/contexts/GameContext';
import { GameState, GameType } from '@/game/logics/gameLogic';

const STATISTICS_STORAGE_KEY = 'tebakkata_statistics';

export interface GameStatistics {
  games_played: number;
  games_won: number;
  current_streak: number;
  max_streak: number;
  guess_distribution: { [key: number]: number };
}

export type Statistics = Record<
  ValidWordLanguages,
  Record<Exclude<GameType, 'custom_word'>, GameStatistics>
>;

function getDefaultGameTypeStatistics(): GameStatistics {
  return {
    games_played: 0,
    games_won: 0,
    current_streak: 0,
    max_streak: 0,
    guess_distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0 },
  };
}

export function getDefaultLanguageStatistics(): Record<
  Exclude<GameType, 'custom_word'>,
  GameStatistics
> {
  return {
    word_of_the_day: getDefaultGameTypeStatistics(),
    random_word: getDefaultGameTypeStatistics(),
  };
}

export function getDefaultStatistics(): Statistics {
  return {
    id: getDefaultLanguageStatistics(),
    en: getDefaultLanguageStatistics(),
  };
}

function getStatisticsFromStorage(): Statistics {
  if (typeof window === 'undefined') {
    return getDefaultStatistics();
  }

  try {
    const stored = localStorage.getItem(STATISTICS_STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);

      if (!parsed.id) {
        parsed.id = getDefaultLanguageStatistics();
      }
      if (!parsed.en) {
        parsed.en = getDefaultLanguageStatistics();
      }

      return parsed;
    }
  } catch (error) {
    console.error('Error reading statistics from localStorage:', error);
  }

  return getDefaultStatistics();
}

function saveStatisticsToStorage(statistics: Statistics): void {
  if (typeof window === 'undefined') return;

  try {
    localStorage.setItem(STATISTICS_STORAGE_KEY, JSON.stringify(statistics));
  } catch (error) {
    console.error('Error saving statistics to localStorage:', error);
  }
}

export function getCurrentStatistics(userData: UserData): Statistics {
  const stats = getStatisticsFromStorage();

  if (
    stats?.id?.random_word &&
    stats?.id?.word_of_the_day &&
    stats?.en?.random_word &&
    stats?.en?.word_of_the_day
  ) {
    return stats;
  }

  return getDefaultStatistics();
}

async function saveStatistics(
  language: ValidWordLanguages,
  gameType: Exclude<GameType, 'custom_word'>,
  stats: GameStatistics,
  userData: UserData,
  setUserData: (state: UserData | ((prevState: UserData) => UserData)) => void
): Promise<void> {
  try {
    const statistics = getCurrentStatistics(userData);

    statistics[language][gameType] = stats;

    saveStatisticsToStorage(statistics);

    setUserData(prev => ({
      ...prev,
      statistics: statistics,
    }));
  } catch (error) {
    console.error('Error saving statistics:', error);
  }
}

export function updateStatistics(
  gameState: GameState,
  userData: UserData,
  setUserData: (state: UserData | ((prevState: UserData) => UserData)) => void
): void {
  const { gameStatus, currentRow, gameType, wordLanguage } = gameState;

  if (!gameType || !wordLanguage) {
    console.error('Invalid gameState passed to updateStatistics:', gameState);
    return;
  }

  if (gameType === 'custom_word') {
    return;
  }

  const stats = getCurrentStatistics(userData)[wordLanguage][gameType];

  if (!stats) {
    console.error('Failed to get statistics for:', wordLanguage, gameType);
    return;
  }

  stats.games_played++;

  if (gameStatus === 'won') {
    stats.games_won++;

    const guessRow = currentRow + 1;
    if (guessRow >= 1 && guessRow <= 6) {
      stats.guess_distribution[guessRow]++;
    }

    stats.current_streak++;
    stats.max_streak = Math.max(stats.max_streak, stats.current_streak);
  } else if (gameStatus === 'lost') {
    stats.current_streak = 0;
  }

  saveStatistics(wordLanguage, gameType, stats, userData, setUserData);
}

export async function resetStatistics(
  userData: UserData,
  setUserData: (updater: (prev: UserData) => UserData) => void
) {
  const defaultStatistics: Statistics = getDefaultStatistics();

  saveStatisticsToStorage(defaultStatistics);
  
  setUserData(prev => ({ ...prev, statistics: defaultStatistics }));
}

export const mockStatistics = (): Statistics => {
  return {
    id: {
      word_of_the_day: {
        games_played: Math.floor(Math.random() * 100) + 80, // 80-179
        games_won: Math.floor(Math.random() * 30) + 50, // 50-79
        current_streak: Math.floor(Math.random() * 20) + 1, // 1-20
        max_streak: Math.floor(Math.random() * 30) + 20, // 20-49
        guess_distribution: {
          '1': Math.floor(Math.random() * 3), // 0-2
          '2': Math.floor(Math.random() * 8) + 2, // 2-9
          '3': Math.floor(Math.random() * 15) + 5, // 5-19
          '4': Math.floor(Math.random() * 20) + 8, // 8-27
          '5': Math.floor(Math.random() * 25) + 10, // 10-34
          '6': Math.floor(Math.random() * 20) + 5, // 5-24
        },
      },
      random_word: {
        games_played: Math.floor(Math.random() * 100) + 80, // 80-179
        games_won: Math.floor(Math.random() * 30) + 50, // 50-79
        current_streak: Math.floor(Math.random() * 25) + 1, // 1-25
        max_streak: Math.floor(Math.random() * 40) + 15, // 15-54
        guess_distribution: {
          '1': Math.floor(Math.random() * 2), // 0-1
          '2': Math.floor(Math.random() * 6) + 1, // 1-6
          '3': Math.floor(Math.random() * 18) + 4, // 4-21
          '4': Math.floor(Math.random() * 25) + 10, // 10-34
          '5': Math.floor(Math.random() * 30) + 15, // 15-44
          '6': Math.floor(Math.random() * 25) + 8, // 8-32
        },
      },
    },
    en: {
      word_of_the_day: {
        games_played: Math.floor(Math.random() * 100) + 80, // 80-179
        games_won: Math.floor(Math.random() * 30) + 50, // 50-79
        current_streak: Math.floor(Math.random() * 18) + 2, // 2-19
        max_streak: Math.floor(Math.random() * 35) + 18, // 18-52
        guess_distribution: {
          '1': Math.floor(Math.random() * 2) + 1, // 1-2
          '2': Math.floor(Math.random() * 10) + 3, // 3-12
          '3': Math.floor(Math.random() * 20) + 8, // 8-27
          '4': Math.floor(Math.random() * 18) + 6, // 6-23
          '5': Math.floor(Math.random() * 22) + 12, // 12-33
          '6': Math.floor(Math.random() * 28) + 10, // 10-37
        },
      },
      random_word: {
        games_played: Math.floor(Math.random() * 100) + 80, // 80-179
        games_won: Math.floor(Math.random() * 30) + 50, // 50-79
        current_streak: Math.floor(Math.random() * 15) + 3, // 3-17
        max_streak: Math.floor(Math.random() * 25) + 25, // 25-49
        guess_distribution: {
          '1': Math.floor(Math.random() * 1), // 0
          '2': Math.floor(Math.random() * 8) + 2, // 2-9
          '3': Math.floor(Math.random() * 16) + 6, // 6-21
          '4': Math.floor(Math.random() * 30) + 15, // 15-44
          '5': Math.floor(Math.random() * 20) + 18, // 18-37
          '6': Math.floor(Math.random() * 15) + 10, // 10-24
        },
      },
    },
  };
};

export async function mockStatisticsData(
  userData: UserData,
  setUserData: (updater: (prev: UserData) => UserData) => void
): Promise<void> {
  try {
    const mockedStatistics = mockStatistics();
    saveStatisticsToStorage(mockedStatistics);
    setUserData(prev => ({
      ...prev,
      statistics: mockedStatistics,
    }));
  } catch (error) {
    console.error('Error mocking statistics:', error);
  }
}
