'use client';

import { useCallback, useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal } from '../components/Modal';
import {
  GameType,
  GameState,
  GameTypes,
  GameStatuses,
} from '@/game/logics/gameLogic';
import { getTodayWordOfTheDayHistory } from '@/game/logics/historyLogic';
import { ShareIcon } from '@/assets/icons/ShareIcon';
import { DownloadIcon } from '@/assets/icons/DownloadIcon';
import { StatsLanguageSelector } from './components/StatsLanguageSelector';
import { WordOfTheDayStreak } from './components/WordOfTheDayStreak';
import { getTodayWord } from '@/game/logics/wordLogic';
import { ValidWordLanguages } from '@/constants/languages/wordLanguages';
import { Toast } from '../../games/Toast';
import { getTodayJakartaDateRaw } from '@/utils/date';
import { downloadImage } from '@/utils/download';
import { shareResult } from '@/utils/share';
import { GameContext } from '@/contexts/GameContext';
import { getCurrentStatistics } from '@/game/logics/statisticsLogic';

interface StatisticsModalProps {
  isOpen: boolean;
  currentGameState: GameState;
  onClose: () => void;
  onClickPlayButton: () => void;
}

export function StatisticsModal({
  isOpen,
  currentGameState,
  onClose,
  onClickPlayButton,
}: StatisticsModalProps) {
  const { t } = useTranslation();
  const { userData } = useContext(GameContext);
  const gameStatistics = getCurrentStatistics(userData);
  const [tab, setTab] = useState<GameType>(currentGameState.gameType);
  const [language, setLanguage] = useState<ValidWordLanguages>(
    currentGameState.wordLanguage
  );
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);

  const [timeUntilNextDay, setTimeUntilNextDay] = useState<string>('');

  const showToastMessage = useCallback((msg: string) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => {
      setShowToast(false);
    }, 3000);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setLanguage(currentGameState.wordLanguage);
      setTab(currentGameState.gameType);
    }
  }, [isOpen, currentGameState.wordLanguage, currentGameState.gameType]);

  const calculateTimeUntilNextDay = () => {
    const jakartaNow = getTodayJakartaDateRaw();

    const jakartaTomorrow = new Date(jakartaNow);
    jakartaTomorrow.setDate(jakartaTomorrow.getDate() + 1);
    jakartaTomorrow.setHours(0, 0, 0, 0);

    const timeDiff = jakartaTomorrow.getTime() - jakartaNow.getTime();

    if (timeDiff <= 0) {
      return '00:00:00';
    }

    const hours = Math.floor(timeDiff / (1000 * 60 * 60));
    const minutes = Math.floor((timeDiff % (1000 * 60 * 60)) / (1000 * 60));
    const seconds = Math.floor((timeDiff % (1000 * 60)) / 1000);

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    if (!isOpen || tab !== GameTypes.WORD_OF_THE_DAY) {
      return;
    }

    const updateCountdown = () => {
      const newTime = calculateTimeUntilNextDay();
      setTimeUntilNextDay(newTime);
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [isOpen, tab]);

  if (!isOpen) return null;

  const showRandomWordAnswer = () => {
    return (
      tab === GameTypes.RANDOM_WORD &&
      currentGameState.gameType === GameTypes.RANDOM_WORD &&
      currentGameState.wordLanguage === language &&
      currentGameState.gameStatus !== GameStatuses.PLAY
    );
  };

  const statisticsText = () => {
    if (tab === GameTypes.WORD_OF_THE_DAY) {
      return (
        <div className="space-y-1 mt-1">
          <p className="text-gray-700 text-sm text-center my-0">
            {t('theWordOfTheDayIs')}
          </p>
          <div className="text-gray-800 text-xl font-bold leading-tight text-center my-0">
            {getTodayWordOfTheDayHistory(language)?.answer ===
            getTodayWord(language) ? (
              <p className="text-green-700 tracking-widest">
                {getTodayWordOfTheDayHistory(language)?.answer}
              </p>
            ) : (
              <p className="text-green-700">_ _ _ _ _</p>
            )}
          </div>
          <p className="text-gray-700 text-sm text-center my-0">
            {t('theNextWordOfTheDayWillBeAvailableIn')}
          </p>
          <p className="text-green-700 text-lg font-semibold text-center font-mono my-0">
            {timeUntilNextDay}
          </p>
        </div>
      );
    } else if (showRandomWordAnswer()) {
      return (
        <div className="space-y-1 mt-1">
          <p className="text-gray-700 text-sm text-center my-0">
            {t('theWordWas')}
          </p>
          <div className="text-gray-800 text-xl font-bold leading-tight text-center my-0">
            <p className="text-green-700 tracking-widest">
              {currentGameState?.answer}
            </p>
          </div>
        </div>
      );
    }
  };

  const statisticsNumber = () => {
    if (tab === GameTypes.CUSTOM_WORD) return null;

    const stats =
      gameStatistics[language][tab as Exclude<GameType, 'custom_word'>];
    return (
      <div className="text-center tracking-tighter bg-gray-100 rounded-lg mt-2 px-2 py-1 grid grid-cols-4 gap-2">
        <div className="px-2 py-2 rounded-lg">
          <div className="text-ms font-bold text-gray-900">
            {stats.games_played}
          </div>
          <div className="text-xs text-gray-600">{t('gamesPlayed')}</div>
        </div>

        <div className="px-2 py-2 rounded-lg">
          <div className="text-md font-bold text-gray-900">
            {stats.games_won}
          </div>
          <div className="text-xs text-gray-600">{t('gamesWon')}</div>
        </div>

        <div className="px-2 py-2 rounded-lg">
          <div className="text-md font-bold text-gray-900">
            {stats.current_streak}
          </div>
          <div className="text-xs text-gray-600">{t('currentStreak')}</div>
        </div>

        <div className="px-2 py-2 rounded-lg">
          <div className="text-md font-bold text-gray-900">
            {stats.max_streak}
          </div>
          <div className="text-xs text-gray-600">{t('maxStreak')}</div>
        </div>
      </div>
    );
  };

  const guessDistribution = () => {
    if (tab === GameTypes.CUSTOM_WORD) return null;

    const stats =
      gameStatistics[language][tab as Exclude<GameType, 'custom_word'>];
    const distribution = stats.guess_distribution;
    const maxCount = Math.max(...(Object.values(distribution) as number[]));

    return (
      <div className="w-full">
        <h3 className="text-sm font-semibold text-gray-700 my-2 text-center">
          {t('guessDistribution')}
        </h3>
        <div className="space-y-1">
          {Object.entries(distribution).map(([row, count]) => {
            const countNum = count as number;
            const percentage = maxCount > 0 ? (countNum / maxCount) * 100 : 0;
            return (
              <div key={row} className="flex items-center gap-2 mr-2">
                <div className="w-4 text-xs font-semibold text-gray-600 text-center">
                  {row}
                </div>
                <div className="relative flex-1 bg-gray-200 rounded-full h-5 overflow-hidden">
                  <div
                    className="bg-green-600 h-full rounded-full transition-all duration-500 flex items-center justify-end pr-2"
                    style={{
                      width: `${Math.max(percentage, count > 0 ? 15 : 0)}%`,
                    }}
                  >
                    {count > 0 && (
                      <span className="text-xs font-semibold text-white">
                        {count}
                      </span>
                    )}
                  </div>
                  {count === 0 && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="text-xs font-semibold text-gray-500"></span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const showShareAndDownloadButton = (
    tab: string,
    language: ValidWordLanguages
  ) => {
    if (tab === GameTypes.WORD_OF_THE_DAY) {
      return (
        getTodayWordOfTheDayHistory(language)?.answer === getTodayWord(language)
      );
    } else if (tab === GameTypes.RANDOM_WORD) {
      return (
        tab === GameTypes.RANDOM_WORD &&
        currentGameState.gameType === GameTypes.RANDOM_WORD &&
        currentGameState.wordLanguage === language &&
        currentGameState.gameStatus !== GameStatuses.PLAY
      );
    }
  };

  const buttons = () => {
    return (
      <div className="flex flex-col justify-center items-center gap-2 border-t border-gray-200 pt-3 mt-3">
        <div className="flex gap-2 w-full">
          <button
            onClick={() =>
              shareResult(currentGameState, tab, language, null, () =>
                showToastMessage(t('copiedToClipboard'))
              )
            }
            disabled={!showShareAndDownloadButton(tab, language)}
            className={`flex-1 flex items-center justify-center gap-2 text-white text-sm py-2 px-3 rounded-lg transition-colors ${
              showShareAndDownloadButton(tab, language)
                ? 'bg-green-700 hover:bg-green-800'
                : 'bg-gray-500 cursor-not-allowed'
            }`}
          >
            <ShareIcon size={4} />
            {t('share')}
          </button>
          <button
            onClick={() => downloadImage(currentGameState, tab, language, null)}
            disabled={!showShareAndDownloadButton(tab, language)}
            className={`flex-1 flex items-center justify-center gap-2 text-white text-sm py-2 px-3 rounded-lg transition-colors ${
              showShareAndDownloadButton(tab, language)
                ? 'bg-green-700 hover:bg-green-800'
                : 'bg-gray-500 cursor-not-allowed'
            }`}
          >
            <DownloadIcon size={4} />
            {t('image')}
          </button>
          <button
            onClick={onClickPlayButton}
            className="flex-1 flex items-center justify-center gap-2 bg-green-700 hover:bg-green-800 text-white text-sm py-2 px-2 rounded-lg transition-colors"
          >
            {t('playAgain')}
          </button>
        </div>
      </div>
    );
  };

  return (
    <>
      <Modal isOpen={isOpen} onClose={onClose}>
        <div className="flex flex-col">
          <div className="flex-1">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-800 text-center mb-1">
              {t('statisticsTitle')}
            </h1>

            <div className="flex justify-around border-b border-gray-200 mb-2">
              <button
                onClick={() => setTab(GameTypes.WORD_OF_THE_DAY)}
                className={`py-2 px-4 text-sm font-medium border-b-2 transition-colors ${
                  tab === GameTypes.WORD_OF_THE_DAY
                    ? 'border-green-600 text-green-800'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <p
                  className={`text-md font-bold ${
                    tab === GameTypes.WORD_OF_THE_DAY
                      ? 'text-green-800'
                      : 'text-gray-500'
                  }`}
                >
                  {t('wordOfTheDay')}
                </p>
              </button>
              <button
                onClick={() => setTab(GameTypes.RANDOM_WORD)}
                className={`py-2 px-4 text-sm font-medium border-b-2 transition-colors ${
                  tab === GameTypes.RANDOM_WORD
                    ? 'border-green-600 text-green-800'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <p
                  className={`text-md font-bold ${
                    tab === GameTypes.RANDOM_WORD
                      ? 'text-green-800'
                      : 'text-gray-500'
                  }`}
                >
                  {t('randomWord')}
                </p>
              </button>
            </div>

            <div className="flex flex-col justify-center items-center">
              <div className='text-gray-700 text-xs text-center pt-1 pb-0'>{t('selectStatisticsLanguage')}</div>
              <div className="my-1">
                <StatsLanguageSelector
                  currentGameState={currentGameState}
                  statsLanguage={language}
                  handleChangeStatsLanguage={setLanguage}
                />
              </div>
              {statisticsText()}
              {statisticsNumber()}
              {tab === GameTypes.WORD_OF_THE_DAY ? (
                <WordOfTheDayStreak language={language} />
              ) : (
                guessDistribution()
              )}
            </div>
          </div>

          <div className="mt-auto">{buttons()}</div>
        </div>
      </Modal>
      <Toast toastMessage={toastMessage} showToast={showToast} />
    </>
  );
}
