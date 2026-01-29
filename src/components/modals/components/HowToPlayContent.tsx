'use client';

import { useTranslation } from 'react-i18next';
import { useContext } from 'react';
import { GameContext } from '@/contexts/GameContext';

const HowToPlayContentExamples = {
  en: {
    correct: ['M', 'O', 'N', 'E', 'Y'],
    present: ['P', 'R', 'I', 'C', 'E'],
    absent: ['D', 'R', 'I', 'V', 'E'],
  },
  id: {
    correct: ['R', 'I', 'N', 'D', 'U'],
    present: ['B', 'U', 'N', 'G', 'A'],
    absent: ['L', 'A', 'M', 'P', 'U'],
  },
};

export function HowToPlayContent() {
  const { t } = useTranslation();
  const { globalGameState } = useContext(GameContext);

  const currentExamples =
    HowToPlayContentExamples[
      globalGameState.wordLanguage as keyof typeof HowToPlayContentExamples
    ] || HowToPlayContentExamples.id;

  return (
    <div className="space-y-2">
      <div className="border-t border-gray-200 pt-1">
        <h3 className="font-semibold text-gray-800 mb-1">
          {t('howToPlayTitle')}
        </h3>

        <div className="space-y-2">
          <p className="text-gray-700 text-sm leading-tight">
            {t('howToPlayIntro')}
          </p>
          <p className="text-gray-700 text-sm leading-tight">
            {t('howToPlayRules')}
          </p>
          <p className="text-gray-700 text-sm leading-tight">
            {t('howToPlayFeedback')}
          </p>
        </div>
      </div>

      <div className="border-t border-gray-200 pt-1">
        <h3 className="font-semibold text-gray-800 mb-1">
          {t('examplesTitle')}
        </h3>

        <div className="space-y-1 mb-3">
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              <div className="w-8 h-8 bg-green-700 text-white font-bold flex items-center justify-center text-sm rounded">
                {currentExamples.correct[0]}
              </div>
              {currentExamples.correct.slice(1).map((letter, index) => (
                <div
                  key={index}
                  className="w-8 h-8 border-2 border-gray-400 text-gray-700 font-bold flex items-center justify-center text-sm rounded"
                >
                  {letter}
                </div>
              ))}
            </div>
          </div>
          <p className="text-sm text-gray-600 mt-0 pt-0">
            {currentExamples.correct[0]} {t('correctExample')}
          </p>
        </div>

        <div className="space-y-1 mb-3">
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              <div className="w-8 h-8 border-2 border-gray-400 text-gray-700 font-bold flex items-center justify-center text-sm rounded">
                {currentExamples.present[0]}
              </div>
              <div className="w-8 h-8 bg-yellow-600 text-white font-bold flex items-center justify-center text-sm rounded">
                {currentExamples.present[1]}
              </div>
              {currentExamples.present.slice(2).map((letter, index) => (
                <div
                  key={index}
                  className="w-8 h-8 border-2 border-gray-400 text-gray-700 font-bold flex items-center justify-center text-sm rounded"
                >
                  {letter}
                </div>
              ))}
            </div>
          </div>
          <p className="text-sm text-gray-600">
            {currentExamples.present[1]} {t('presentExample')}
          </p>
        </div>

        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <div className="flex gap-1">
              {currentExamples.absent.slice(0, 3).map((letter, index) => (
                <div
                  key={index}
                  className="w-8 h-8 border-2 border-gray-400 text-gray-700 font-bold flex items-center justify-center text-sm rounded"
                >
                  {letter}
                </div>
              ))}
              <div className="w-8 h-8 bg-gray-500 text-white font-bold flex items-center justify-center text-sm rounded">
                {currentExamples.absent[3]}
              </div>
              <div className="w-8 h-8 border-2 border-gray-400 text-gray-700 font-bold flex items-center justify-center text-sm rounded">
                {currentExamples.absent[4]}
              </div>
            </div>
          </div>
          <p className="text-sm text-gray-600">
            {currentExamples.absent[3]} {t('absentExample')}
          </p>
        </div>
      </div>
    </div>
  );
}
