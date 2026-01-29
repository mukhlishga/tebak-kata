'use client';

import { CustomWord, GameState, GameTypes } from '@/game/logics/gameLogic';
import { createContext, useState, ReactNode } from 'react';
import {
  availableWordLanguages,
  ValidWordLanguages,
} from '@/constants/languages/wordLanguages';
import { getDefaultStatistics, Statistics } from '@/game/logics/statisticsLogic';

export interface UserData {
  statistics: Statistics;
}

interface GameContextType {
  globalGameState: GameState;
  setGlobalGameState: (
    state: GameState | ((prevState: GameState) => GameState)
  ) => void;
  showAnswer: boolean;
  setShowAnswer: (value: boolean) => void;
  customWord: CustomWord;
  setCustomWord: (value: CustomWord) => void;
  userData: UserData;
  setUserData: (state: UserData | ((prevState: UserData) => UserData)) => void;
}

const initalGlobalGameState: GameState = {
  board: Array(6)
    .fill(null)
    .map(() =>
      Array(5)
        .fill(null)
        .map(() => ({ letter: '', state: 'empty' }))
    ),
  currentRow: 0,
  currentCol: 0,
  gameStatus: 'play',
  gameType: GameTypes.WORD_OF_THE_DAY,
  answer: '',
  wordLanguage:
    (process.env.NEXT_PUBLIC_DEFAULT_GAME_LANGUAGE as ValidWordLanguages) ||
    availableWordLanguages.id.code,
};

const initialStore: GameContextType = {
  globalGameState: initalGlobalGameState,
  setGlobalGameState: () => {},
  showAnswer: false,
  setShowAnswer: () => {},
  customWord: { id: '', word: '', clue: '' },
  setCustomWord: () => {},
  userData: { statistics: getDefaultStatistics() } as UserData,
  setUserData: () => {},
};

export const GameContext = createContext<GameContextType>(initialStore);

export function GameProvider({ children }: { children: ReactNode }) {
  const [globalGameState, setGlobalGameState] = useState(
    initialStore.globalGameState
  );
  const [showAnswer, setShowAnswer] = useState(initialStore.showAnswer);
  const [customWord, setCustomWord] = useState(initialStore.customWord);
  const [userData, setUserData] = useState(initialStore.userData);

  return (
    <GameContext.Provider
      value={{
        globalGameState,
        setGlobalGameState,
        showAnswer,
        setShowAnswer,
        customWord,
        setCustomWord,
        userData,
        setUserData,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}
