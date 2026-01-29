'use client';

import { useState, useEffect, useCallback, useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { GameBoard } from '@/components/games/GameBoard';
import { Keyboard } from '@/components/games/Keyboard';
import { SettingModal } from '@/components/modals/SettingModal';
import { PlayWordOfTheDayModal } from '@/components/modals/PlayWordOfTheDayModal';
import { PlayRandomWordModal } from '@/components/modals/PlayRandomWordModal';
import { PlayCustomWordModal } from '@/components/modals/customWordModal/PlayCustomWordModal';
import {
  GameState,
  GameStatus,
  CellState,
  createGameState,
  checkGuess,
  GameTypes,
} from '@/game/logics/gameLogic';
import { updateStatistics } from '@/game/logics/statisticsLogic';
import {
  updateGameHistory,
  getTodayWordOfTheDayHistory,
  createGameStateFromHistory,
  extractUsedLettersFromBoard,
} from './logics/historyLogic';
import {
  isValidWord,
  getRandomWord,
  getTodayWord,
  isInappropriateWord,
} from '@/game/logics/wordLogic';
import { GameContext } from '@/contexts/GameContext';
import { StatisticsModal } from '@/components/modals/statisticsModal/StatisticsModal';
import { Toast } from '@/components/games/Toast';
import { TopSection } from '@/components/games/TopSection';
import { CustomWordClueModal } from '@/components/modals/customWordModal/CustomWordClueModal';
import { CustomWordResultModal } from '@/components/modals/customWordModal/CustomWordResultModal';
import { DebugModal } from '@/components/modals/DebugModal';
import { LeaderboardModal } from '@/components/modals/leaderboardModal/LeaderboardModal';
import { HowToPlayModal } from '@/components/modals/HowToPlayModal';

interface WordleGameProps {
  targetWord: string;
  hasCache?: boolean;
}

export function WordleGame({ targetWord, hasCache = false }: WordleGameProps) {
  const { t } = useTranslation();
  const {
    globalGameState,
    setGlobalGameState,
    customWord,
    userData,
    setUserData,
  } = useContext(GameContext);

  const isCustomWordGame = customWord && customWord.word;

  const [isLoadedFromCache, setIsLoadedFromCache] = useState(() => {
    if (isCustomWordGame) return false;
    if (hasCache) return true;
    const todayHistory = getTodayWordOfTheDayHistory(
      globalGameState.wordLanguage
    );
    return !!todayHistory;
  });

  const [gameState, setGameState] = useState<GameState>(() => {
    if (isCustomWordGame) {
      return createGameState(
        targetWord,
        globalGameState.wordLanguage,
        'play',
        GameTypes.CUSTOM_WORD
      );
    }

    if (hasCache) {
      const todayHistory = getTodayWordOfTheDayHistory(
        globalGameState.wordLanguage
      );
      if (todayHistory) {
        return createGameStateFromHistory(todayHistory);
      }
    }

    return createGameState(
      targetWord,
      globalGameState.wordLanguage,
      'play',
      GameTypes.WORD_OF_THE_DAY
    );
  });

  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);
  const [usedLetters, setUsedLetters] = useState<{ [key: string]: CellState }>(
    () => {
      if (hasCache) {
        const todayHistory = getTodayWordOfTheDayHistory(
          globalGameState.wordLanguage
        );
        if (todayHistory) {
          return extractUsedLettersFromBoard(todayHistory.board);
        }
      }

      return {};
    }
  );

  const [showPlayTodayWordModal, setShowPlayTodayWordModal] = useState(() => {
    if (isCustomWordGame) return false;
    if (hasCache) return false;
    const todayHistory = getTodayWordOfTheDayHistory(
      globalGameState.wordLanguage
    );
    return !todayHistory;
  });

  const [showPlayRandomWordModal, setShowPlayRandomWordModal] = useState(false);
  const [showCustomWordModal, setShowCustomWordModal] = useState(false);
  const [showCustomWordClueModal, setShowCustomWordClueModal] =
    useState<boolean>(!!isCustomWordGame);
  const [showCustomWordResultModal, setShowCustomWordResultModal] =
    useState(false);
  const [showSettingModal, setShowSettingModal] = useState(false);
  const [showDebugModal, setShowDebugModal] = useState(false);
  const [showStatisticsModal, setShowStatisticsModal] = useState(false);
  const [showLeaderboardModal, setShowLeaderboardModal] = useState(false);
  const [showHowToPlayModal, setShowHowToPlayModal] = useState(false);
  const [revealingRowIndex, setRevealingRowIndex] = useState<
    number | undefined
  >(undefined);
  const [revealingCellIndex, setRevealingCellIndex] = useState<number>(-1);
  const [shakingRowIndex, setShakingRowIndex] = useState<number | undefined>(
    undefined
  );

  const letterRevealDelay = parseInt(
    process.env.NEXT_PUBLIC_LETTER_REVEAL_DELAY || '500'
  );
  const toastDelay = parseInt(process.env.NEXT_PUBLIC_TOAST_DELAY || '1200');
  const errorToastDelay = parseInt(
    process.env.NEXT_PUBLIC_ERROR_TOAST_DELAY || '500'
  );

  const resultModalDelay = parseInt(
    process.env.NEXT_PUBLIC_RESULT_MODAL_DELAY || '1500'
  );

  useEffect(() => {
    setGlobalGameState(gameState);
  }, [gameState, setGlobalGameState]);

  const showToastMessage = useCallback(
    (msg: string) => {
      setToastMessage(msg);
      setShowToast(true);
      setTimeout(() => {
        setShowToast(false);
      }, toastDelay);
    },
    [toastDelay]
  );

  const updateUsedLetters = useCallback(
    (guess: string, results: CellState[]) => {
      const newUsedLetters = { ...usedLetters };

      for (let i = 0; i < guess.length; i++) {
        const letter = guess[i];
        const result = results[i];

        if (
          !newUsedLetters[letter] ||
          result === 'correct' ||
          (result === 'present' && newUsedLetters[letter] === 'absent')
        ) {
          newUsedLetters[letter] = result;
        }
      }

      setUsedLetters(newUsedLetters);
    },
    [usedLetters]
  );

  const getRandomSuccessMessage = useCallback(
    (row: number): string => {
      const messages = t(`success.${row}`, { returnObjects: true }) as string[];
      if (!Array.isArray(messages) || messages.length === 0) return '';
      return messages[Math.floor(Math.random() * messages.length)] || '';
    },
    [t]
  );

  const getRandomFailMessage = useCallback((): string => {
    const messages = t('failure', { returnObjects: true }) as string[];
    if (!Array.isArray(messages) || messages.length === 0) return '';
    return messages[Math.floor(Math.random() * messages.length)] || '';
  }, [t]);

  const getRandomBanterMessage = useCallback((): string => {
    const messages = t('banter', { returnObjects: true }) as string[];
    if (!Array.isArray(messages) || messages.length === 0) return '';
    return messages[Math.floor(Math.random() * messages.length)] || '';
  }, [t]);

  const handleKeyPress = useCallback(
    (letter: string) => {
      if (gameState.gameStatus !== 'play') return;

      setGameState(prevState => {
        if (prevState.currentCol < 5) {
          const newBoard = [...prevState.board];
          newBoard[prevState.currentRow][prevState.currentCol] = {
            letter,
            state: 'filled',
          };

          return {
            ...prevState,
            board: newBoard,
            currentCol: prevState.currentCol + 1,
          };
        }
        return prevState;
      });
    },
    [gameState.gameStatus]
  );

  const handleBackspace = useCallback(() => {
    if (gameState.gameStatus !== 'play') return;

    setGameState(prevState => {
      if (prevState.currentCol > 0) {
        const newBoard = [...prevState.board];
        newBoard[prevState.currentRow][prevState.currentCol - 1] = {
          letter: '',
          state: 'empty',
        };

        return {
          ...prevState,
          board: newBoard,
          currentCol: prevState.currentCol - 1,
        };
      }
      return prevState;
    });
  }, [gameState.gameStatus]);

  const handleEnter = useCallback(() => {
    if (gameState.gameStatus !== 'play') return;

    if (gameState.currentCol !== 5 || revealingRowIndex !== undefined) {
      if (revealingRowIndex === undefined) {
        showToastMessage(t('completeWord'));
        setShakingRowIndex(gameState.currentRow);
        setTimeout(() => setShakingRowIndex(undefined), errorToastDelay);
      }
      return;
    }

    const guess = gameState.board[gameState.currentRow]
      .map(cell => cell.letter)
      .join('');

    let isValid = isValidWord(guess, globalGameState.wordLanguage);

    if (gameState.gameType === GameTypes.CUSTOM_WORD) {
      isValid = true;
    }

    if (!isValid) {
      showToastMessage(t('invalidWord'));
      setShakingRowIndex(gameState.currentRow);
      setTimeout(() => setShakingRowIndex(undefined), errorToastDelay);
      return;
    }

    const isInappropriate = isInappropriateWord(guess);

    if (isInappropriate) {
      showToastMessage(t('inappropriateWord'));
      setShakingRowIndex(gameState.currentRow);
      setTimeout(() => setShakingRowIndex(undefined), errorToastDelay);
      return;
    }

    const results = checkGuess(guess, gameState.answer);
    const currentRowIndex = gameState.currentRow;
    const isCorrect = guess === gameState.answer;
    const isLastRow = currentRowIndex === 5;

    setRevealingRowIndex(currentRowIndex);

    for (let i = 0; i < 5; i++) {
      setTimeout(() => {
        setRevealingCellIndex(i);

        setGameState(prevState => {
          const newBoard = [...prevState.board];
          newBoard[currentRowIndex][i] = {
            letter: guess[i],
            state: results[i],
          };
          return {
            ...prevState,
            board: newBoard,
          };
        });

        if (i === 4) {
          setTimeout(() => {
            updateUsedLetters(guess, results);

            setGameState(prevState => {
              const newState = { ...prevState };

              if (isCorrect) {
                showToastMessage(getRandomSuccessMessage(currentRowIndex));
                newState.gameStatus = 'won';
              } else if (isLastRow) {
                showToastMessage(getRandomFailMessage());
                newState.gameStatus = 'lost';
              } else {
                newState.currentRow = prevState.currentRow + 1;
                newState.currentCol = 0;

                if (newState.currentRow === 5) {
                  showToastMessage(getRandomBanterMessage());
                }
              }

              return newState;
            });

            if (isCorrect) {
              const updatedGameState = {
                ...gameState,
                wordLanguage: globalGameState.wordLanguage,
                currentRow: currentRowIndex,
                gameStatus: 'won' as GameStatus,
              };
              updateStatistics(updatedGameState, userData, setUserData);
              if (gameState.gameType === GameTypes.WORD_OF_THE_DAY) {
                updateGameHistory(updatedGameState);
              }
            } else if (isLastRow) {
              const updatedGameState = {
                ...gameState,
                wordLanguage: globalGameState.wordLanguage,
                currentRow: currentRowIndex,
                gameStatus: 'lost' as GameStatus,
              };
              updateStatistics(updatedGameState, userData, setUserData);
              if (gameState.gameType === GameTypes.WORD_OF_THE_DAY) {
                updateGameHistory(updatedGameState);
              }
            }

            setRevealingRowIndex(undefined);
            setRevealingCellIndex(-1);
          }, letterRevealDelay);
        }
      }, i * letterRevealDelay);
    }
  }, [
    gameState,
    globalGameState.wordLanguage,
    updateUsedLetters,
    showToastMessage,
    getRandomSuccessMessage,
    getRandomFailMessage,
    letterRevealDelay,
    t,
    errorToastDelay,
    revealingRowIndex,
    getRandomBanterMessage,
    userData,
    setUserData,
  ]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (gameState.gameStatus !== 'play' || !event.key) return;

      if (event.key === 'Enter') {
        handleEnter();
      } else if (event.key === 'Backspace') {
        handleBackspace();
      } else if (/^[A-Za-z]$/.test(event.key)) {
        handleKeyPress(event.key.toUpperCase());
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState.gameStatus, handleEnter, handleBackspace, handleKeyPress]);

  useEffect(() => {
    if (gameState.gameStatus === 'won' || gameState.gameStatus === 'lost') {
      const timer = setTimeout(
        () => {
          if (gameState.gameType === GameTypes.CUSTOM_WORD) {
            setShowCustomWordResultModal(true);
          } else {
            setShowStatisticsModal(true);
          }
        },
        isLoadedFromCache ? 500 : resultModalDelay
      );

      return () => clearTimeout(timer);
    }
  }, [
    gameState.gameStatus,
    resultModalDelay,
    isLoadedFromCache,
    gameState.gameType,
  ]);

  const handlePlayWordOfTheDay = () => {
    const newTargetWord = getTodayWord(globalGameState.wordLanguage);

    const todayHistory = getTodayWordOfTheDayHistory(
      globalGameState.wordLanguage
    );

    if (todayHistory) {
      setGameState(createGameStateFromHistory(todayHistory));
      setUsedLetters(extractUsedLettersFromBoard(todayHistory.board));
      setIsLoadedFromCache(true);
    } else {
      setGameState(
        createGameState(
          newTargetWord,
          globalGameState.wordLanguage,
          'play',
          GameTypes.WORD_OF_THE_DAY
        )
      );
      setUsedLetters({});
      setIsLoadedFromCache(false);
    }

    setShowStatisticsModal(false);
    setShowPlayTodayWordModal(false);
    setShowPlayRandomWordModal(false);
  };

  const handlePlayRandomWord = () => {
    const newTargetWord = getRandomWord(globalGameState.wordLanguage);
    setGameState(
      createGameState(
        newTargetWord,
        globalGameState.wordLanguage,
        'play',
        GameTypes.RANDOM_WORD
      )
    );
    setUsedLetters({});
    setIsLoadedFromCache(false);
    setShowStatisticsModal(false);
    setShowPlayTodayWordModal(false);
    setShowPlayRandomWordModal(false);
    setShowCustomWordResultModal(false);
  };

  const handlePlayCustomWord = () => {
    const newTargetWord = customWord.word;
    setGameState(
      createGameState(
        newTargetWord,
        globalGameState.wordLanguage,
        'play',
        GameTypes.CUSTOM_WORD
      )
    );
    setUsedLetters({});
    setIsLoadedFromCache(false);
    setShowStatisticsModal(false);
    setShowPlayTodayWordModal(false);
    setShowPlayRandomWordModal(false);
    setShowCustomWordModal(false);
    setShowCustomWordClueModal(true);
  };

  return (
    <div>
      <div className="flex flex-col justify-start h-dvh bg-white p-2 sm:p-4">
        <TopSection
          gameState={gameState}
          setShowPlayTodayWord={setShowPlayTodayWordModal}
          setShowPlayRandomWord={setShowPlayRandomWordModal}
          setShowCustomWord={setShowCustomWordModal}
          setShowSettingModal={setShowSettingModal}
          setShowStatisticsModal={setShowStatisticsModal}
          setShowClueModal={setShowCustomWordClueModal}
          setShowCustomWordResultModal={setShowCustomWordResultModal}
          setShowLeaderboardModal={setShowLeaderboardModal}
          setShowDebugModal={setShowDebugModal}
          setShowHowToPlayModal={setShowHowToPlayModal}
        />

        <GameBoard
          classname="mt-8 sm:mt-12"
          game={gameState}
          isRevealing={revealingRowIndex !== undefined}
          revealingRowIndex={revealingRowIndex}
          revealingCellIndex={revealingCellIndex}
          shakingRowIndex={shakingRowIndex}
        />

        <Keyboard
          className="max-w-dvw mx-auto"
          onKeyPress={handleKeyPress}
          onEnter={handleEnter}
          onBackspace={handleBackspace}
          usedLetters={usedLetters}
        />
      </div>

      <Toast toastMessage={toastMessage} showToast={showToast} />

      <PlayWordOfTheDayModal
        isOpen={showPlayTodayWordModal}
        onClose={() => {
          setShowPlayTodayWordModal(false);
        }}
        onClickPlayButton={handlePlayWordOfTheDay}
      />

      <PlayRandomWordModal
        isOpen={showPlayRandomWordModal}
        onClose={() => setShowPlayRandomWordModal(false)}
        onClickPlayButton={handlePlayRandomWord}
      />

      <PlayCustomWordModal
        isOpen={showCustomWordModal}
        onClose={() => setShowCustomWordModal(false)}
        onClickPlayButton={() => handlePlayCustomWord()}
      />

      <SettingModal
        isOpen={showSettingModal}
        onClose={() => {
          setShowSettingModal(false);
        }}
      />

      <DebugModal
        isOpen={showDebugModal}
        onClose={() => {
          setShowDebugModal(false);
        }}
      />

      <StatisticsModal
        isOpen={showStatisticsModal}
        currentGameState={gameState}
        onClose={() => {
          setShowStatisticsModal(false);
        }}
        onClickPlayButton={handlePlayRandomWord}
      />

      <LeaderboardModal
        isOpen={showLeaderboardModal}
        currentGameState={gameState}
        onClose={() => {
          setShowLeaderboardModal(false);
        }}
      />

      <HowToPlayModal
        isOpen={showHowToPlayModal}
        onClose={() => {
          setShowHowToPlayModal(false);
        }}
      />

      <CustomWordClueModal
        isOpen={showCustomWordClueModal}
        onClose={() => setShowCustomWordClueModal(false)}
      />

      <CustomWordResultModal
        isOpen={showCustomWordResultModal}
        onClose={() => {
          setShowCustomWordResultModal(false);
        }}
      />
    </div>
  );
}
