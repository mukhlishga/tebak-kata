'use client';

import { useContext } from 'react';
import i18n from '@/utils/i18n';
import {
  availableWordLanguages,
  ValidWordLanguages,
} from '@/constants/languages/wordLanguages';
import { SlidingText } from './components/SlidingText';
import { GameContext } from '@/contexts/GameContext';
import { GameTypes } from '@/game/logics/gameLogic';

interface AppTitleProps {
  className?: string;
}

export function AppTitle({ className }: AppTitleProps) {
  const { globalGameState } = useContext(GameContext);
  const textDuration = 3000;
  const initialDelay = 5000;
  const delayBetweenIteration = 20000;

  return (
    <div className={className}>
      <div className="flex items-center justify-center">
        <div className="relative flex items-center justify-center">
          <h1 className="text-2xl sm:text-4xl font-bold text-gray-800 text-center">
            {process.env.NEXT_PUBLIC_APP_TITLE || 'Tebak Kata'}
          </h1>
          {(globalGameState.gameType === GameTypes.WORD_OF_THE_DAY ||
            globalGameState.gameType === GameTypes.RANDOM_WORD) && (
            <div className="absolute left-full ml-1 z-0">
              <div className="flex flex-col">
                <div className="m-0 p-0 text-sm">
                  {Object.values(availableWordLanguages).find(
                    lang => lang.code === globalGameState.wordLanguage
                  )?.flag || ''}
                </div>
                <SlidingText
                  text={
                    Object.values(availableWordLanguages).find(
                      lang => lang.code === globalGameState.wordLanguage
                    )?.label[i18n.language as ValidWordLanguages] || ''
                  }
                  width="w-15"
                  textSize="text-xs"
                  duration={textDuration}
                  initialDelay={initialDelay}
                  delayBetweenIteration={delayBetweenIteration}
                  className="mt-0"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
