'use client';

import { useContext, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Modal } from '../components/Modal';
import { GameType, GameState, GameTypes } from '@/game/logics/gameLogic';
import { LeaderboardLanguageSelector } from './components/LeaderboardLanguageSelector';
import { ValidWordLanguages } from '@/constants/languages/wordLanguages';
import { GameContext } from '@/contexts/GameContext';

interface LeaderboardModalProps {
  isOpen: boolean;
  currentGameState: GameState;
  onClose: () => void;
}

export function LeaderboardModal({
  isOpen,
  currentGameState,
  onClose,
}: LeaderboardModalProps) {
  const { t } = useTranslation();
  const [tab, setTab] = useState<GameType>(currentGameState.gameType);
  const [language, setLanguage] = useState<ValidWordLanguages>(
    currentGameState.wordLanguage
  );

  useEffect(() => {
    if (isOpen) {
      setLanguage(currentGameState.wordLanguage);
      setTab(currentGameState.gameType);
    }
  }, [isOpen, currentGameState.wordLanguage, currentGameState.gameType]);

  if (!isOpen) return null;

  const leaderboardContent = () => {
    return (
      <div className="flex justify-center items-center h-32">
        <p className="text-gray-500">{t('leaderboardDisabled')}</p>
      </div>
    );
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose}>
        <div className="flex flex-col">
          <div className="flex-1">
            <h1 className="text-xl sm:text-2xl font-bold text-gray-800 text-center mb-1">
              {t('leaderboardTitle')}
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
              <div className="my-1">
                <LeaderboardLanguageSelector
                  currentGameState={currentGameState}
                  statsLanguage={language}
                  handleChangeStatsLanguage={setLanguage}
                />
              </div>
            </div>
          </div>

          {leaderboardContent()}
        </div>
    </Modal>
  );
}
