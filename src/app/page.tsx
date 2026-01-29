'use client';

import { useState, useEffect, useContext, Suspense } from 'react';
import '@/utils/i18n';
import { GameContext, GameProvider } from '@/contexts/GameContext';
import { getTodayWord } from '@/game/logics/wordLogic';
import { getTodayWordOfTheDayHistory } from '@/game/logics/historyLogic';
import { WordleGame } from '@/game';
import { LoadingIcon } from '@/assets/icons/LoadingIcon';
import { useTranslation } from 'react-i18next';
import { getDefaultStatistics } from '@/game/logics/statisticsLogic';

interface GameInitialData {
  targetWord: string;
  hasCache: boolean;
}

function GameInitializer() {
  const { t } = useTranslation();
  const { globalGameState, setUserData } = useContext(GameContext);
  const defaultAnswer = process.env.NEXT_PUBLIC_DEFAULT_ANSWER || 'FINAL';
  const [initialData, setInitialData] = useState<GameInitialData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    setIsLoading(true);
    setInitialData(null);

    const initializeApp = async () => {
      let targetWord = defaultAnswer;
      let hasCache = false;

      try {
        const todayHistory = getTodayWordOfTheDayHistory(
          globalGameState.wordLanguage
        );

        if (todayHistory && todayHistory.answer) {
          const expectedTodayWord = getTodayWord(globalGameState.wordLanguage);
          if (todayHistory.answer === expectedTodayWord) {
            targetWord = todayHistory.answer;
            hasCache = true;
          } else {
            targetWord = expectedTodayWord;
            hasCache = false;
          }
        } else {
          targetWord = getTodayWord(globalGameState.wordLanguage);
          hasCache = false;
        }
      } catch (error) {
        console.error('Error initializing app:', error);
        targetWord = defaultAnswer;
        hasCache = false;
      } finally {
        setInitialData({ targetWord, hasCache });
      }
    };

    try {
      setUserData({
        statistics: getDefaultStatistics(),
      });

      initializeApp().finally(() => {
        setIsLoading(false);
      });
    } catch (error) {
      console.error('Initialization error:', error);
      initializeApp().finally(() => {
        setIsLoading(false);
      });
    }
  }, []);

  const loading = () => {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-white">
        <LoadingIcon size={32} />
        <div className="text-gray-800 text-lg font-medium">{t('loading')}</div>
      </div>
    );
  };

  if (isLoading || !initialData) {
    return loading();
  }

  return (
    <WordleGame
      targetWord={initialData.targetWord}
      hasCache={initialData.hasCache}
    />
  );
}

export default function Home() {
  return (
    <main>
      <GameProvider>
        <Suspense
          fallback={
            <div className="flex flex-col items-center justify-center min-h-screen bg-white">
              <LoadingIcon size={32} />
            </div>
          }
        >
          <GameInitializer />
        </Suspense>
      </GameProvider>
    </main>
  );
}
